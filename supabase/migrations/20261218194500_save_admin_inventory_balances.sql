create or replace function public.set_admin_inventory_balance(
  p_admin_user_id uuid,p_product_id uuid,p_color_id uuid,p_size_id uuid,
  p_physical integer,p_in_transit integer
)
returns void
language plpgsql
security definer
set search_path=public
as $$
begin
  if not exists(select 1 from public.admin_profiles where user_id=p_admin_user_id) then
    raise exception 'Обліковий запис адміністратора не знайдено.';
  end if;
  if p_size_id is not null then
    insert into public.admin_inventory_balances(admin_user_id,product_id,size_id,physical_quantity,in_transit_quantity)
    values(p_admin_user_id,p_product_id,p_size_id,p_physical,p_in_transit)
    on conflict(admin_user_id,size_id) where size_id is not null
    do update set physical_quantity=excluded.physical_quantity,in_transit_quantity=excluded.in_transit_quantity,updated_at=now();
  elsif p_color_id is not null then
    insert into public.admin_inventory_balances(admin_user_id,product_id,color_id,physical_quantity,in_transit_quantity)
    values(p_admin_user_id,p_product_id,p_color_id,p_physical,p_in_transit)
    on conflict(admin_user_id,color_id) where color_id is not null
    do update set physical_quantity=excluded.physical_quantity,in_transit_quantity=excluded.in_transit_quantity,updated_at=now();
  else
    insert into public.admin_inventory_balances(admin_user_id,product_id,physical_quantity,in_transit_quantity)
    values(p_admin_user_id,p_product_id,p_physical,p_in_transit)
    on conflict(admin_user_id,product_id) where color_id is null and size_id is null
    do update set physical_quantity=excluded.physical_quantity,in_transit_quantity=excluded.in_transit_quantity,updated_at=now();
  end if;
end;
$$;
revoke all on function public.set_admin_inventory_balance(uuid,uuid,uuid,uuid,integer,integer) from public,anon,authenticated;
grant execute on function public.set_admin_inventory_balance(uuid,uuid,uuid,uuid,integer,integer) to service_role;

create or replace function public.save_catalog_product_base(p_payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_product_id uuid;
  v_name text;
  v_color jsonb;
  v_size jsonb;
  v_color_id uuid;
  v_size_id uuid;
  v_keep_color_ids uuid[] := array[]::uuid[];
  v_keep_size_ids uuid[] := array[]::uuid[];
  v_photo text;
  v_image jsonb;
  v_image_url text;
  v_image_index integer;
  v_inventory jsonb;
  v_admin_id uuid;
  v_has_variants boolean;
  v_stock integer;
  v_expected integer;
begin
  v_name := nullif(btrim(p_payload->>'name'), '');
  if v_name is null then raise exception 'Вкажіть назву товару.'; end if;

  if nullif(p_payload->>'id','') is not null then
    v_product_id := (p_payload->>'id')::uuid;
    update public.products
       set name = v_name,
           short_description = nullif(p_payload->>'short_description',''),
           description = nullif(p_payload->>'description',''),
           supplier_url = nullif(btrim(p_payload->>'supplier_url'),''),
           product_facts = case when jsonb_typeof(p_payload->'product_facts') = 'array'
                                then p_payload->'product_facts' else product_facts end,
           updated_at = now()
     where id = v_product_id;
    if not found then raise exception 'Товар не знайдено.'; end if;
  else
    insert into public.products
      (name, short_description, description, supplier_url, product_facts, is_published)
    values
      (v_name, nullif(p_payload->>'short_description',''),
       nullif(p_payload->>'description',''),
       nullif(btrim(p_payload->>'supplier_url'),''),
       case when jsonb_typeof(p_payload->'product_facts') = 'array'
            then p_payload->'product_facts' else '[]'::jsonb end,
       false)
    returning id into v_product_id;
  end if;

  if jsonb_typeof(p_payload->'photos') = 'array' then
    delete from public.product_images where product_id = v_product_id;
    v_image_index := 0;
    for v_image in select value from jsonb_array_elements(p_payload->'photos')
    loop
      v_image_url := nullif(btrim(v_image #>> '{}'), '');
      if v_image_url is null then continue; end if;
      insert into public.product_images(product_id, image_url, is_primary, sort_order)
      values (v_product_id, v_image_url, v_image_index = 0, v_image_index);
      v_image_index := v_image_index + 1;
    end loop;
  else
    v_photo := nullif(btrim(p_payload->>'photo'),'');
    delete from public.product_images where product_id = v_product_id and is_primary = true;
    if v_photo is not null then
      insert into public.product_images(product_id, image_url, is_primary, sort_order)
      values (v_product_id, v_photo, true, 0);
    end if;
  end if;

  for v_color in
    select value from jsonb_array_elements(
      case when jsonb_typeof(p_payload->'colors') = 'array' then p_payload->'colors' else '[]'::jsonb end
    )
  loop
    if nullif(btrim(v_color->>'name'),'') is null then continue; end if;
    v_color_id := nullif(v_color->>'id','')::uuid;
    if v_color_id is not null then
      update public.product_colors
         set name = btrim(v_color->>'name'),
             image_url = nullif(btrim(v_color->>'imageUrl'),''),
             stock_quantity = greatest(0, coalesce((v_color->>'stock')::integer,0)),
             expected_quantity = greatest(0, coalesce((v_color->>'expected')::integer,0)),
             is_active = true, updated_at = now()
       where id = v_color_id and product_id = v_product_id;
      if not found then
        insert into public.product_colors
          (id, product_id, name, image_url, stock_quantity, expected_quantity, sort_order, is_active)
        values
          (v_color_id, v_product_id, btrim(v_color->>'name'),
           nullif(btrim(v_color->>'imageUrl'),''),
           greatest(0,coalesce((v_color->>'stock')::integer,0)),
           greatest(0,coalesce((v_color->>'expected')::integer,0)),
           cardinality(v_keep_color_ids), true);
      end if;
    else
      insert into public.product_colors
        (product_id, name, image_url, stock_quantity, expected_quantity, sort_order, is_active)
      values
        (v_product_id, btrim(v_color->>'name'), nullif(btrim(v_color->>'imageUrl'),''),
         greatest(0,coalesce((v_color->>'stock')::integer,0)),
         greatest(0,coalesce((v_color->>'expected')::integer,0)),
         cardinality(v_keep_color_ids), true)
      returning id into v_color_id;
    end if;
    v_keep_color_ids := array_append(v_keep_color_ids, v_color_id);

    if jsonb_typeof(v_color->'photos') = 'array' then
      delete from public.product_color_images where color_id = v_color_id;
      v_image_index := 0;
      for v_image in select value from jsonb_array_elements(v_color->'photos')
      loop
        v_image_url := nullif(btrim(v_image #>> '{}'), '');
        if v_image_url is null then continue; end if;
        insert into public.product_color_images(product_id, color_id, image_url, sort_order)
        values (v_product_id, v_color_id, v_image_url, v_image_index);
        v_image_index := v_image_index + 1;
      end loop;
    end if;

    for v_size in
      select value from jsonb_array_elements(
        case when jsonb_typeof(v_color->'sizes') = 'array' then v_color->'sizes' else '[]'::jsonb end
      )
    loop
      if nullif(btrim(v_size->>'name'),'') is null then continue; end if;
      v_size_id := nullif(v_size->>'id','')::uuid;
      if v_size_id is not null then
        update public.product_sizes
           set color_id = v_color_id, name = btrim(v_size->>'name'),
               stock_quantity = greatest(0,coalesce((v_size->>'stock')::integer,0)),
               expected_quantity = greatest(0,coalesce((v_size->>'expected')::integer,0)),
               is_active = true, updated_at = now()
         where id = v_size_id and product_id = v_product_id;
        if not found then
          insert into public.product_sizes
            (id, product_id, color_id, name, stock_quantity, expected_quantity, sort_order, is_active)
          values
            (v_size_id, v_product_id, v_color_id, btrim(v_size->>'name'),
             greatest(0,coalesce((v_size->>'stock')::integer,0)),
             greatest(0,coalesce((v_size->>'expected')::integer,0)),
             cardinality(v_keep_size_ids), true);
        end if;
      else
        insert into public.product_sizes
          (product_id, color_id, name, stock_quantity, expected_quantity, sort_order, is_active)
        values
          (v_product_id, v_color_id, btrim(v_size->>'name'),
           greatest(0,coalesce((v_size->>'stock')::integer,0)),
           greatest(0,coalesce((v_size->>'expected')::integer,0)),
           cardinality(v_keep_size_ids), true)
        returning id into v_size_id;
      end if;
      v_keep_size_ids := array_append(v_keep_size_ids, v_size_id);
      for v_inventory in select value from jsonb_array_elements(
        case when jsonb_typeof(v_size->'inventory')='array' then v_size->'inventory' else '[]'::jsonb end
      )
      loop
        perform public.set_admin_inventory_balance(
          (v_inventory->>'admin_user_id')::uuid,v_product_id,null,v_size_id,
          greatest(0,coalesce((v_inventory->>'physical')::integer,0)),
          greatest(0,coalesce((v_inventory->>'in_transit')::integer,0))
        );
      end loop;
    end loop;
    if jsonb_array_length(case when jsonb_typeof(v_color->'sizes')='array' then v_color->'sizes' else '[]'::jsonb end)=0 then
      for v_inventory in select value from jsonb_array_elements(
        case when jsonb_typeof(v_color->'inventory')='array' then v_color->'inventory' else '[]'::jsonb end
      )
      loop
        perform public.set_admin_inventory_balance(
          (v_inventory->>'admin_user_id')::uuid,v_product_id,v_color_id,null,
          greatest(0,coalesce((v_inventory->>'physical')::integer,0)),
          greatest(0,coalesce((v_inventory->>'in_transit')::integer,0))
        );
      end loop;
    end if;
  end loop;

  for v_size in
    select value from jsonb_array_elements(
      case when jsonb_typeof(p_payload->'sizes') = 'array' then p_payload->'sizes' else '[]'::jsonb end
    )
  loop
    if nullif(btrim(v_size->>'name'),'') is null then continue; end if;
    v_size_id := nullif(v_size->>'id','')::uuid;
    if v_size_id is not null then
      update public.product_sizes
         set color_id = null, name = btrim(v_size->>'name'),
             stock_quantity = greatest(0,coalesce((v_size->>'stock')::integer,0)),
             expected_quantity = greatest(0,coalesce((v_size->>'expected')::integer,0)),
             is_active = true, updated_at = now()
       where id = v_size_id and product_id = v_product_id;
      if not found then
        insert into public.product_sizes
          (id, product_id, color_id, name, stock_quantity, expected_quantity, sort_order, is_active)
        values
          (v_size_id, v_product_id, null, btrim(v_size->>'name'),
           greatest(0,coalesce((v_size->>'stock')::integer,0)),
           greatest(0,coalesce((v_size->>'expected')::integer,0)),
           cardinality(v_keep_size_ids), true);
      end if;
    else
      insert into public.product_sizes
        (product_id, color_id, name, stock_quantity, expected_quantity, sort_order, is_active)
      values
        (v_product_id, null, btrim(v_size->>'name'),
         greatest(0,coalesce((v_size->>'stock')::integer,0)),
         greatest(0,coalesce((v_size->>'expected')::integer,0)),
         cardinality(v_keep_size_ids), true)
      returning id into v_size_id;
    end if;
    v_keep_size_ids := array_append(v_keep_size_ids, v_size_id);
    for v_inventory in select value from jsonb_array_elements(
      case when jsonb_typeof(v_size->'inventory')='array' then v_size->'inventory' else '[]'::jsonb end
    )
    loop
      perform public.set_admin_inventory_balance(
        (v_inventory->>'admin_user_id')::uuid,v_product_id,null,v_size_id,
        greatest(0,coalesce((v_inventory->>'physical')::integer,0)),
        greatest(0,coalesce((v_inventory->>'in_transit')::integer,0))
      );
    end loop;
  end loop;

  update public.product_colors
     set is_active = false, updated_at = now()
   where product_id = v_product_id and not (id = any(v_keep_color_ids));
  update public.product_sizes
     set is_active = false, updated_at = now()
   where product_id = v_product_id and not (id = any(v_keep_size_ids));

  v_has_variants := cardinality(v_keep_color_ids) > 0 or cardinality(v_keep_size_ids) > 0;
  if v_has_variants then
    v_stock := 0; v_expected := 0;
  else
    v_stock := greatest(0, coalesce((p_payload->>'stock_quantity')::integer,0));
    v_expected := greatest(0, coalesce((p_payload->>'expected_quantity')::integer,0));
  end if;

  update public.products
     set stock_quantity = 0, expected_quantity = 0,
         availability_status = 'check',
         updated_at = now()
   where id = v_product_id;
  if not v_has_variants then
    for v_inventory in select value from jsonb_array_elements(
      case when jsonb_typeof(p_payload->'inventory')='array' then p_payload->'inventory' else '[]'::jsonb end
    )
    loop
      perform public.set_admin_inventory_balance(
        (v_inventory->>'admin_user_id')::uuid,v_product_id,null,null,
        greatest(0,coalesce((v_inventory->>'physical')::integer,0)),
        greatest(0,coalesce((v_inventory->>'in_transit')::integer,0))
      );
    end loop;
  end if;
  perform public.sync_admin_inventory_for_product(v_product_id);
  update public.products p set availability_status = case
    when exists(select 1 from public.admin_inventory_balances b where b.product_id=p.id and b.physical_quantity>0)
    then 'in_stock' else 'check' end
  where p.id=v_product_id;
  return v_product_id;
end;
$$;

revoke all on function public.save_catalog_product(jsonb) from public, anon, authenticated;
grant execute on function public.save_catalog_product(jsonb) to service_role;


alter table public.products drop column if exists supplier_source;

create or replace function public.save_catalog_product(p_payload jsonb)
returns uuid
language plpgsql
security definer
set search_path=public
as $$
declare v_product_id uuid;
begin
  v_product_id := public.save_catalog_product_base(p_payload);
  update public.products p
     set availability_status = case when exists(
       select 1 from public.admin_inventory_balances b
       where b.product_id=v_product_id and b.physical_quantity>0
     ) then 'in_stock' else 'check' end
   where p.id=v_product_id;
  return v_product_id;
end;
$$;
revoke all on function public.save_catalog_product(jsonb) from public,anon,authenticated;
grant execute on function public.save_catalog_product(jsonb) to service_role;

