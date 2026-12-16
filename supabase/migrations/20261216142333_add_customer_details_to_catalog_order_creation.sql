create or replace function public.create_catalog_order(
  p_lines jsonb,
  p_prepayment numeric,
  p_customer_name text,
  p_phone text,
  p_city text,
  p_delivery_details text
)
returns table(order_id uuid, order_number bigint, total_amount numeric, prepayment_amount numeric, remaining_amount numeric)
language plpgsql
set search_path to ''
as $function$
declare
  v_created record;
begin
  select * into v_created
  from public.create_catalog_order(p_lines, p_prepayment);

  update public.orders
    set customer_name = nullif(trim(p_customer_name), ''),
        phone = nullif(trim(p_phone), ''),
        city = nullif(trim(p_city), ''),
        delivery_details = nullif(trim(p_delivery_details), ''),
        updated_at = now()
    where id = v_created.order_id;

  return query
    select v_created.order_id, v_created.order_number, v_created.total_amount,
           v_created.prepayment_amount, v_created.remaining_amount;
end;
$function$;
