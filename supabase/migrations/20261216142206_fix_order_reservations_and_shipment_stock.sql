-- Orders reserve stock while active; physical stock changes only when the parcel is marked as sent.
alter table public.order_items
  add column if not exists color_id uuid,
  add column if not exists size_id uuid;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'order_items_color_id_fkey') then
    alter table public.order_items
      add constraint order_items_color_id_fkey
      foreign key (color_id) references public.product_colors(id) on delete set null;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'order_items_size_id_fkey') then
    alter table public.order_items
      add constraint order_items_size_id_fkey
      foreign key (size_id) references public.product_sizes(id) on delete set null;
  end if;
end $$;

create or replace function public.create_catalog_order(p_lines jsonb, p_prepayment numeric default 0)
returns table(order_id uuid, order_number bigint, total_amount numeric, prepayment_amount numeric, remaining_amount numeric)
language plpgsql
set search_path to ''
as $function$
declare
  v_order_id uuid;
  v_order_number bigint;
  v_total numeric(12,2) := 0;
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
  if jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) = 0 then
    raise exception 'Додайте хоча б один товар до замовлення.';
  end if;

  for v_line in select value from jsonb_array_elements(p_lines)
  loop
    v_quantity := (v_line->>'quantity')::integer;
    v_unit_price := (v_line->>'unit_price')::numeric;
    if v_quantity is null or v_quantity < 1 or v_unit_price is null or v_unit_price <= 0 then
      raise exception 'Некоректна кількість або ціна позиції.';
    end if;
    v_total := v_total + (v_quantity * v_unit_price);
  end loop;

  v_prepayment := coalesce(p_prepayment, 0);
  if v_prepayment < 0 or v_prepayment > v_total then
    raise exception 'Передоплата має бути від 0 до суми замовлення.';
  end if;

  -- Lock each selected stock row and ensure existing active orders plus this request
  -- do not reserve more units than are physically available.
  for v_line in select value from jsonb_array_elements(p_lines)
  loop
    v_product_id := (v_line->>'product_id')::uuid;
    v_color_id := nullif(v_line->>'color_id','')::uuid;
    v_size_id := nullif(v_line->>'size_id','')::uuid;
    v_quantity := (v_line->>'quantity')::integer;

    if v_size_id is not null then
      select s.stock_quantity into v_stock
      from public.product_sizes s
      where s.id = v_size_id and s.product_id = v_product_id
        and s.color_id is not distinct from v_color_id
      for update;
    elsif v_color_id is not null then
      select c.stock_quantity into v_stock
      from public.product_colors c
      where c.id = v_color_id and c.product_id = v_product_id
      for update;
    else
      select p.stock_quantity into v_stock
      from public.products p
      where p.id = v_product_id
        and not exists (select 1 from public.product_colors c where c.product_id = p.id)
        and not exists (select 1 from public.product_sizes s where s.product_id = p.id)
      for update;
    end if;

    if v_stock is null then
      raise exception 'Товар або вибраний варіант не знайдено.';
    end if;

    select coalesce(sum(oi.quantity), 0)::integer into v_reserved
    from public.order_items oi
    join public.orders o on o.id = oi.order_id
    where oi.product_id = v_product_id
      and oi.color_id is not distinct from v_color_id
      and oi.size_id is not distinct from v_size_id
      and o.status in ('created', 'awaiting_shipment');

    select coalesce(sum((entry->>'quantity')::integer), 0)::integer into v_requested
    from jsonb_array_elements(p_lines) as entry
    where (entry->>'product_id')::uuid = v_product_id
      and nullif(entry->>'color_id','')::uuid is not distinct from v_color_id
      and nullif(entry->>'size_id','')::uuid is not distinct from v_size_id;

    if v_reserved + v_requested > v_stock then
      raise exception 'Недостатньо вільного залишку для цього товару або варіанта. Фізично є: %, вже зарезервовано: %.', v_stock, v_reserved;
    end if;
  end loop;

  insert into public.orders (
    customer_name, phone, city, delivery_details, status, source,
    total_amount, prepayment_amount, remaining_amount
  ) values (
    null, null, null, null, 'created', 'catalog',
    v_total, v_prepayment, v_total - v_prepayment
  ) returning id, orders.order_number into v_order_id, v_order_number;

  for v_line in select value from jsonb_array_elements(p_lines)
  loop
    v_product_id := (v_line->>'product_id')::uuid;
    v_color_id := nullif(v_line->>'color_id','')::uuid;
    v_size_id := nullif(v_line->>'size_id','')::uuid;
    v_quantity := (v_line->>'quantity')::integer;
    v_unit_price := (v_line->>'unit_price')::numeric;
    v_name := coalesce(nullif(v_line->>'product_name',''), 'Товар');
    v_variant := nullif(v_line->>'variant_snapshot','');

    insert into public.order_items (
      order_id, product_id, color_id, size_id,
      product_name_snapshot, variant_snapshot, unit_price, quantity
    ) values (
      v_order_id, v_product_id, v_color_id, v_size_id,
      v_name, v_variant, v_unit_price, v_quantity
    );
  end loop;

  return query select v_order_id, v_order_number, v_total, v_prepayment, v_total - v_prepayment;
end;
$function$;

create or replace function public.update_catalog_order_status(
  p_order_id uuid,
  p_status text,
  p_tracking_number text default null
)
returns table(order_id uuid, order_number bigint, status text, tracking_number text)
language plpgsql
set search_path to ''
as $function$
declare
  v_order public.orders%rowtype;
  v_item record;
  v_tracking text;
begin
  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Замовлення не знайдено.';
  end if;

  v_tracking := coalesce(nullif(trim(p_tracking_number), ''), v_order.tracking_number);

  if p_status = 'awaiting_shipment' and v_order.status = 'created' then
    update public.orders set status = 'awaiting_shipment', updated_at = now()
    where id = p_order_id;

  elsif p_status = 'shipped' and v_order.status in ('created', 'awaiting_shipment') then
    if v_tracking is null then
      raise exception 'Для відправлення спочатку додайте номер ТТН.';
    end if;

    for v_item in
      select product_id, color_id, size_id, quantity
      from public.order_items
      where order_id = p_order_id and product_id is not null
    loop
      perform * from public.apply_inventory_movement(
        v_item.product_id, v_item.color_id, v_item.size_id, 'sale', -v_item.quantity,
        'Відправлення замовлення №' || v_order.order_number::text
      );
    end loop;

    update public.orders
      set status = 'shipped', tracking_number = v_tracking, shipped_at = coalesce(shipped_at, now()), updated_at = now()
      where id = p_order_id;

  elsif p_status = 'delivered' and v_order.status = 'shipped' then
    update public.orders
      set status = 'delivered', delivered_at = coalesce(delivered_at, now()), updated_at = now()
      where id = p_order_id;

  elsif p_status = 'refused' and v_order.status = 'shipped' then
    update public.orders
      set status = 'refused', refused_at = coalesce(refused_at, now()), updated_at = now()
      where id = p_order_id;

  else
    raise exception 'Недопустимий перехід статусу замовлення.';
  end if;

  return query
    select o.id, o.order_number, o.status, o.tracking_number
    from public.orders o
    where o.id = p_order_id;
end;
$function$;
