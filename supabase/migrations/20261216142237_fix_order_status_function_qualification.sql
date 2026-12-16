-- Make the order status transition RPC safe when its output column name matches an order_items column.
-- Also make re-saving a TTN on an already-sent order idempotent: it must not decrement stock twice.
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

  elsif p_status = 'shipped' and v_order.status = 'shipped' then
    if v_tracking is null then
      raise exception 'Для відправлення спочатку додайте номер ТТН.';
    end if;
    update public.orders set tracking_number = v_tracking, updated_at = now()
    where id = p_order_id;

  elsif p_status = 'shipped' and v_order.status in ('created', 'awaiting_shipment') then
    if v_tracking is null then
      raise exception 'Для відправлення спочатку додайте номер ТТН.';
    end if;

    for v_item in
      select oi.product_id, oi.color_id, oi.size_id, oi.quantity
      from public.order_items oi
      where oi.order_id = p_order_id and oi.product_id is not null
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
