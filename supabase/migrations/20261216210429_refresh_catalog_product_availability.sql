alter function public.save_catalog_product(jsonb) rename to save_catalog_product_base;

create function public.save_catalog_product(p_payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_product_id uuid;
begin
  v_product_id := public.save_catalog_product_base(p_payload);
  update public.products p
     set availability_status = case
       when p.stock_quantity > 0
         or exists (select 1 from public.product_colors c where c.product_id = v_product_id and c.is_active = true and c.stock_quantity > 0)
         or exists (select 1 from public.product_sizes s where s.product_id = v_product_id and s.is_active = true and s.stock_quantity > 0)
       then 'in_stock'
       else 'check'
     end
   where p.id = v_product_id;
  return v_product_id;
end;
$$;

revoke all on function public.save_catalog_product(jsonb) from public, anon, authenticated;
grant execute on function public.save_catalog_product(jsonb) to service_role;
