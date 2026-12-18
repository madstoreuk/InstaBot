create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.admin_profiles enable row level security;
revoke all on public.admin_profiles from anon, authenticated;
grant all on public.admin_profiles to service_role;

create table if not exists public.admin_inventory_balances (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid not null references public.admin_profiles(user_id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  color_id uuid references public.product_colors(id) on delete cascade,
  size_id uuid references public.product_sizes(id) on delete cascade,
  physical_quantity integer not null default 0 check (physical_quantity >= 0),
  in_transit_quantity integer not null default 0 check (in_transit_quantity >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint admin_inventory_one_target check (not (color_id is not null and size_id is not null))
);
create unique index if not exists admin_inventory_product_target_uq
  on public.admin_inventory_balances(admin_user_id, product_id)
  where color_id is null and size_id is null;
create unique index if not exists admin_inventory_color_target_uq
  on public.admin_inventory_balances(admin_user_id, color_id)
  where color_id is not null;
create unique index if not exists admin_inventory_size_target_uq
  on public.admin_inventory_balances(admin_user_id, size_id)
  where size_id is not null;
create index if not exists admin_inventory_product_idx
  on public.admin_inventory_balances(product_id, admin_user_id);
alter table public.admin_inventory_balances enable row level security;
revoke all on public.admin_inventory_balances from anon, authenticated;
grant all on public.admin_inventory_balances to service_role;

alter table public.inventory_movements
  add column if not exists admin_user_id uuid references public.admin_profiles(user_id) on delete set null;

create or replace function public.sync_admin_inventory_for_product(p_product_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.admin_inventory_balances(admin_user_id, product_id)
  select a.user_id, p.id
  from public.admin_profiles a
  join public.products p on p.id = p_product_id
  where not exists (select 1 from public.product_colors c where c.product_id=p.id and c.is_active=true)
    and not exists (select 1 from public.product_sizes s where s.product_id=p.id and s.is_active=true)
  on conflict do nothing;

  insert into public.admin_inventory_balances(admin_user_id, product_id, color_id)
  select a.user_id, c.product_id, c.id
  from public.admin_profiles a
  join public.product_colors c on c.product_id=p_product_id and c.is_active=true
  where not exists (select 1 from public.product_sizes s where s.color_id=c.id and s.is_active=true)
  on conflict do nothing;

  insert into public.admin_inventory_balances(admin_user_id, product_id, size_id)
  select a.user_id, s.product_id, s.id
  from public.admin_profiles a
  join public.product_sizes s on s.product_id=p_product_id and s.is_active=true
  on conflict do nothing;
end;
$$;
revoke all on function public.sync_admin_inventory_for_product(uuid) from public, anon, authenticated;
grant execute on function public.sync_admin_inventory_for_product(uuid) to service_role;

create or replace function public.handle_admin_auth_user_inventory()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_product_id uuid;
begin
  insert into public.admin_profiles(user_id, email)
  values (new.id, new.email)
  on conflict (user_id) do update
    set email=excluded.email, updated_at=now();

  for v_product_id in select id from public.products loop
    perform public.sync_admin_inventory_for_product(v_product_id);
  end loop;
  return new;
end;
$$;
drop trigger if exists on_auth_user_admin_inventory_created on auth.users;
create trigger on_auth_user_admin_inventory_created
after insert or update of email on auth.users
for each row execute function public.handle_admin_auth_user_inventory();

insert into public.admin_profiles(user_id,email)
select id,email from auth.users
on conflict(user_id) do update set email=excluded.email,updated_at=now();

do $$
declare v_product_id uuid;
begin
  for v_product_id in select id from public.products loop
    perform public.sync_admin_inventory_for_product(v_product_id);
  end loop;
end;
$$;

-- Preserve existing aggregate quantities by assigning each opening balance to the currently registered administrator(s).
insert into public.admin_inventory_balances(admin_user_id,product_id,physical_quantity,in_transit_quantity)
select a.user_id,p.id,p.stock_quantity,p.expected_quantity
from public.admin_profiles a cross join public.products p
where not exists(select 1 from public.product_colors c where c.product_id=p.id and c.is_active=true)
  and not exists(select 1 from public.product_sizes s where s.product_id=p.id and s.is_active=true)
on conflict (admin_user_id,product_id) where color_id is null and size_id is null
do update set physical_quantity=excluded.physical_quantity,in_transit_quantity=excluded.in_transit_quantity,updated_at=now();

insert into public.admin_inventory_balances(admin_user_id,product_id,color_id,physical_quantity,in_transit_quantity)
select a.user_id,c.product_id,c.id,c.stock_quantity,c.expected_quantity
from public.admin_profiles a join public.product_colors c on c.is_active=true
where not exists(select 1 from public.product_sizes s where s.color_id=c.id and s.is_active=true)
on conflict (admin_user_id,color_id) where color_id is not null
do update set physical_quantity=excluded.physical_quantity,in_transit_quantity=excluded.in_transit_quantity,updated_at=now();

insert into public.admin_inventory_balances(admin_user_id,product_id,size_id,physical_quantity,in_transit_quantity)
select a.user_id,s.product_id,s.id,s.stock_quantity,s.expected_quantity
from public.admin_profiles a join public.product_sizes s on s.is_active=true
on conflict (admin_user_id,size_id) where size_id is not null
do update set physical_quantity=excluded.physical_quantity,in_transit_quantity=excluded.in_transit_quantity,updated_at=now();

create or replace function public.record_admin_inventory_movement(
  p_product_id uuid,
  p_admin_user_id uuid,
  p_movement_type text,
  p_quantity_delta integer,
  p_color_id uuid default null,
  p_size_id uuid default null,
  p_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_balance public.admin_inventory_balances%rowtype;
  v_movement_id uuid;
begin
  if p_movement_type not in ('receipt','adjustment','sale','return') then
    raise exception 'Невідомий тип руху залишку.';
  end if;
  if p_quantity_delta = 0 then raise exception 'Кількість зміни не може дорівнювати нулю.'; end if;
  if p_movement_type='receipt' and p_quantity_delta < 0 then raise exception 'Кількість надходження має бути додатною.'; end if;

  select * into v_balance
  from public.admin_inventory_balances
  where admin_user_id=p_admin_user_id and product_id=p_product_id
    and ((p_size_id is not null and size_id=p_size_id)
      or (p_size_id is null and p_color_id is not null and color_id=p_color_id)
      or (p_size_id is null and p_color_id is null and color_id is null and size_id is null))
  for update;
  if not found then raise exception 'Залишок цього адміністратора для вибраного товару або варіанта не знайдено.'; end if;

  if p_movement_type='receipt' then
    if v_balance.in_transit_quantity < p_quantity_delta then raise exception 'Кількість у дорозі недостатня для такого надходження.'; end if;
    update public.admin_inventory_balances
       set physical_quantity=physical_quantity+p_quantity_delta,
           in_transit_quantity=in_transit_quantity-p_quantity_delta,updated_at=now()
     where id=v_balance.id;
  else
    if v_balance.physical_quantity+p_quantity_delta < 0 then raise exception 'Фізичний залишок не може бути від’ємним.'; end if;
    update public.admin_inventory_balances
       set physical_quantity=physical_quantity+p_quantity_delta,updated_at=now()
     where id=v_balance.id;
  end if;

  insert into public.inventory_movements(product_id,color_id,size_id,admin_user_id,movement_type,quantity_delta,note)
  values(p_product_id,p_color_id,p_size_id,p_admin_user_id,p_movement_type,p_quantity_delta,p_note)
  returning id into v_movement_id;
  return v_movement_id;
end;
$$;
revoke all on function public.record_admin_inventory_movement(uuid,uuid,text,integer,uuid,uuid,text) from public, anon, authenticated;
grant execute on function public.record_admin_inventory_movement(uuid,uuid,text,integer,uuid,uuid,text) to service_role;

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

  v_photo := nullif(btrim(p_payload->>'photo'),'');
  delete from public.product_images where product_id = v_product_id and is_primary = true;
  if v_photo is not null then
    insert into public.product_images(product_id, image_url, is_primary, sort_order)
    values (v_product_id, v_photo, true, 0);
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
    end loop;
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
     set stock_quantity = v_stock, expected_quantity = v_expected,
         availability_status = case when v_stock > 0 then 'in_stock' else 'check' end,
         updated_at = now()
   where id = v_product_id;
  perform public.sync_admin_inventory_for_product(v_product_id);
  return v_product_id;
end;
$$;

revoke all on function public.save_catalog_product(jsonb) from public, anon, authenticated;
grant execute on function public.save_catalog_product(jsonb) to service_role;


alter table public.products drop column if exists supplier_source;
