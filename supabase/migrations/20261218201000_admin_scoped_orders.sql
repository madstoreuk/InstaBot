alter table public.orders
  add column if not exists created_by_admin_id uuid references public.admin_profiles(user_id) on delete set null;
create index if not exists orders_created_by_admin_status_idx
  on public.orders(created_by_admin_id,status);

create or replace function public.create_catalog_order(
  p_lines jsonb,p_prepayment numeric default 0,p_admin_user_id uuid default null
)
returns table(order_id uuid,order_number bigint,total_amount numeric,prepayment_amount numeric,remaining_amount numeric)
language plpgsql
set search_path=''
as $function$
declare
  v_order_id uuid;
  v_order_number bigint;
  v_total numeric(12,2):=0;
  v_prepayment numeric(12,2);
  v_line jsonb;
  v_product_id uuid;
  v_color_id uuid;
  v_size_id uuid;
  v_quantity integer;
  v_requested integer;
  v_reserved integer;
  v_stock integer;
  v_unit_price numeric(12,2);
  v_name text;
  v_variant text;
begin
  if not exists(select 1 from public.admin_profiles where user_id=p_admin_user_id) then
    raise exception 'Обліковий запис адміністратора не знайдено.';
  end if;
  if jsonb_typeof(p_lines)<>'array' or jsonb_array_length(p_lines)=0 then
    raise exception 'Додайте хоча б один товар до замовлення.';
  end if;

  for v_line in select value from jsonb_array_elements(p_lines)
  loop
    v_quantity:=(v_line->>'quantity')::integer;
    v_unit_price:=(v_line->>'unit_price')::numeric;
    if v_quantity is null or v_quantity<1 or v_unit_price is null or v_unit_price<=0 then
      raise exception 'Некоректна кількість або ціна позиції.';
    end if;
    v_total:=v_total+(v_quantity*v_unit_price);
  end loop;

  v_prepayment:=coalesce(p_prepayment,0);
  if v_prepayment<0 or v_prepayment>v_total then
    raise exception 'Передоплата має бути від 0 до суми замовлення.';
  end if;

  for v_line in select value from jsonb_array_elements(p_lines)
  loop
    v_product_id:=(v_line->>'product_id')::uuid;
    v_color_id:=nullif(v_line->>'color_id','')::uuid;
    v_size_id:=nullif(v_line->>'size_id','')::uuid;
    v_quantity:=(v_line->>'quantity')::integer;

    select b.physical_quantity into v_stock
    from public.admin_inventory_balances b
    where b.admin_user_id=p_admin_user_id and b.product_id=v_product_id
      and b.color_id is not distinct from case when v_size_id is null then v_color_id else null end
      and b.size_id is not distinct from v_size_id
    for update;
    if v_stock is null then raise exception 'Залишок цього адміністратора для товару або варіанта не знайдено.'; end if;

    select coalesce(sum(oi.quantity),0)::integer into v_reserved
    from public.order_items oi
    join public.orders o on o.id=oi.order_id
    where oi.product_id=v_product_id
      and oi.color_id is not distinct from v_color_id
      and oi.size_id is not distinct from v_size_id
      and o.created_by_admin_id=p_admin_user_id
      and o.status in ('created','awaiting_shipment');

    select coalesce(sum((entry->>'quantity')::integer),0)::integer into v_requested
    from jsonb_array_elements(p_lines) as entry
    where (entry->>'product_id')::uuid=v_product_id
      and nullif(entry->>'color_id','')::uuid is not distinct from v_color_id
      and nullif(entry->>'size_id','')::uuid is not distinct from v_size_id;

    if v_reserved+v_requested>v_stock then
      raise exception 'Недостатньо вільного залишку цього адміністратора. Фізично є: %, вже зарезервовано: %.',v_stock,v_reserved;
    end if;
  end loop;

  insert into public.orders(
    customer_name,phone,city,delivery_details,status,source,
    total_amount,prepayment_amount,remaining_amount,created_by_admin_id
  ) values(
    null,null,null,null,'created','catalog',
    v_total,v_prepayment,v_total-v_prepayment,p_admin_user_id
  ) returning id,orders.order_number into v_order_id,v_order_number;

  for v_line in select value from jsonb_array_elements(p_lines)
  loop
    v_product_id:=(v_line->>'product_id')::uuid;
    v_color_id:=nullif(v_line->>'color_id','')::uuid;
    v_size_id:=nullif(v_line->>'size_id','')::uuid;
    v_quantity:=(v_line->>'quantity')::integer;
    v_unit_price:=(v_line->>'unit_price')::numeric;
    v_name:=coalesce(nullif(v_line->>'product_name',''),'Товар');
    v_variant:=nullif(v_line->>'variant_snapshot','');
    insert into public.order_items(
      order_id,product_id,color_id,size_id,product_name_snapshot,variant_snapshot,unit_price,quantity
    ) values(v_order_id,v_product_id,v_color_id,v_size_id,v_name,v_variant,v_unit_price,v_quantity);
  end loop;

  return query select v_order_id,v_order_number,v_total,v_prepayment,v_total-v_prepayment;
end;
$function$;

create or replace function public.update_catalog_order_status(
  p_order_id uuid,p_status text,p_tracking_number text default null,p_admin_user_id uuid default null
)
returns table(order_id uuid,order_number bigint,status text,tracking_number text)
language plpgsql
set search_path=''
as $function$
declare
  v_order public.orders%rowtype;
  v_item record;
  v_tracking text;
  v_owner_admin_id uuid;
begin
  select * into v_order from public.orders where id=p_order_id for update;
  if not found then raise exception 'Замовлення не знайдено.'; end if;
  v_owner_admin_id:=coalesce(v_order.created_by_admin_id,p_admin_user_id);
  if v_owner_admin_id is null then raise exception 'Не визначено адміністратора, відповідального за залишок цього замовлення.'; end if;
  v_tracking:=coalesce(nullif(trim(p_tracking_number),''),v_order.tracking_number);

  if p_status='awaiting_shipment' and v_order.status='created' then
    update public.orders set status='awaiting_shipment',updated_at=now() where id=p_order_id;
  elsif p_status='shipped' and v_order.status='shipped' then
    if v_tracking is null then raise exception 'Для відправлення спочатку додайте номер ТТН.'; end if;
    update public.orders set tracking_number=v_tracking,updated_at=now() where id=p_order_id;
  elsif p_status='shipped' and v_order.status in ('created','awaiting_shipment') then
    if v_tracking is null then raise exception 'Для відправлення спочатку додайте номер ТТН.'; end if;
    for v_item in
      select oi.product_id,oi.color_id,oi.size_id,oi.quantity
      from public.order_items oi where oi.order_id=p_order_id and oi.product_id is not null
    loop
      perform public.record_admin_inventory_movement(
        v_item.product_id,v_owner_admin_id,'sale',-v_item.quantity,
        v_item.color_id,v_item.size_id,'Відправлення замовлення №'||v_order.order_number::text
      );
    end loop;
    update public.orders
      set status='shipped',tracking_number=v_tracking,shipped_at=coalesce(shipped_at,now()),updated_at=now()
      where id=p_order_id;
  elsif p_status='delivered' and v_order.status='shipped' then
    update public.orders set status='delivered',delivered_at=coalesce(delivered_at,now()),updated_at=now() where id=p_order_id;
  elsif p_status='refused' and v_order.status='shipped' then
    update public.orders set status='refused',refused_at=coalesce(refused_at,now()),updated_at=now() where id=p_order_id;
  else
    raise exception 'Недопустимий перехід статусу замовлення.';
  end if;
  return query select o.id,o.order_number,o.status,o.tracking_number from public.orders o where o.id=p_order_id;
end;
$function$;

revoke all on function public.create_catalog_order(jsonb,numeric,uuid) from public,anon,authenticated;
grant execute on function public.create_catalog_order(jsonb,numeric,uuid) to service_role;
revoke all on function public.update_catalog_order_status(uuid,text,text,uuid) from public,anon,authenticated;
grant execute on function public.update_catalog_order_status(uuid,text,text,uuid) to service_role;
