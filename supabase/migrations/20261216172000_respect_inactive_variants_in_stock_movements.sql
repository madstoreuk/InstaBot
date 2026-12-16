create or replace function public.apply_inventory_movement(
  p_product_id uuid,
  p_color_id uuid,
  p_size_id uuid,
  p_movement_type text,
  p_quantity_delta integer,
  p_note text default null
)
returns table(movement_id uuid, new_stock integer)
language plpgsql
set search_path to ''
as $function$
declare
  v_stock integer;
  v_movement_id uuid;
begin
  if p_quantity_delta is null or p_quantity_delta = 0 then
    raise exception 'Кількість зміни має бути ненульовою.';
  end if;
  if p_movement_type not in ('receipt','adjustment','sale','return') then
    raise exception 'Невідомий тип складської операції.';
  end if;
  if p_movement_type in ('receipt','return') and p_quantity_delta < 0 then
    raise exception 'Надходження та повернення мають збільшувати залишок.';
  end if;
  if p_movement_type = 'sale' and p_quantity_delta > 0 then
    raise exception 'Продаж має зменшувати залишок.';
  end if;

  if p_size_id is not null then
    update public.product_sizes
      set stock_quantity = stock_quantity + p_quantity_delta,
          expected_quantity = case when p_movement_type = 'receipt'
            then greatest(expected_quantity - p_quantity_delta, 0)
            else expected_quantity end
      where id = p_size_id
        and product_id = p_product_id
        and color_id is not distinct from p_color_id
        and is_active = true
        and stock_quantity + p_quantity_delta >= 0
      returning stock_quantity into v_stock;
  elsif p_color_id is not null then
    update public.product_colors c
      set stock_quantity = c.stock_quantity + p_quantity_delta,
          expected_quantity = case when p_movement_type = 'receipt'
            then greatest(c.expected_quantity - p_quantity_delta, 0)
            else c.expected_quantity end
      where c.id = p_color_id
        and c.product_id = p_product_id
        and c.is_active = true
        and c.stock_quantity + p_quantity_delta >= 0
        and not exists (
          select 1 from public.product_sizes s
          where s.product_id = p_product_id
            and s.color_id = p_color_id
            and s.is_active = true
        )
      returning c.stock_quantity into v_stock;
  else
    update public.products p
      set stock_quantity = p.stock_quantity + p_quantity_delta,
          expected_quantity = case when p_movement_type = 'receipt'
            then greatest(p.expected_quantity - p_quantity_delta, 0)
            else p.expected_quantity end,
          updated_at = now()
      where p.id = p_product_id
        and p.stock_quantity + p_quantity_delta >= 0
        and not exists (
          select 1 from public.product_colors c
          where c.product_id = p_product_id and c.is_active = true
        )
        and not exists (
          select 1 from public.product_sizes s
          where s.product_id = p_product_id and s.is_active = true
        )
      returning p.stock_quantity into v_stock;
  end if;

  if v_stock is null then
    raise exception 'Варіант не знайдено або недостатньо залишку для цієї операції.';
  end if;

  insert into public.inventory_movements
    (product_id, color_id, size_id, movement_type, quantity_delta, note)
  values
    (p_product_id, p_color_id, p_size_id, p_movement_type, p_quantity_delta, nullif(trim(p_note), ''))
  returning id into v_movement_id;

  return query select v_movement_id, v_stock;
end;
$function$;
