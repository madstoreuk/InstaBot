alter table public.products
  add column if not exists stock_quantity integer not null default 0
    check (stock_quantity >= 0),
  add column if not exists expected_quantity integer not null default 0
    check (expected_quantity >= 0);

create table if not exists public.product_colors (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  image_url text,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  expected_quantity integer not null default 0 check (expected_quantity >= 0),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, product_id)
);

create unique index if not exists product_colors_product_name_unique
  on public.product_colors(product_id, lower(name));

create index if not exists product_colors_product_sort_idx
  on public.product_colors(product_id, sort_order, created_at);

create table if not exists public.product_sizes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  color_id uuid,
  name text not null check (length(trim(name)) > 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  expected_quantity integer not null default 0 check (expected_quantity >= 0),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, product_id),
  constraint product_sizes_color_product_fkey
    foreign key (color_id, product_id)
    references public.product_colors(id, product_id)
    on delete cascade
);

create unique index if not exists product_sizes_color_name_unique
  on public.product_sizes(product_id, color_id, lower(name))
  where color_id is not null;

create unique index if not exists product_sizes_standalone_name_unique
  on public.product_sizes(product_id, lower(name))
  where color_id is null;

create index if not exists product_sizes_product_color_sort_idx
  on public.product_sizes(product_id, color_id, sort_order, created_at);

alter table public.product_colors enable row level security;
alter table public.product_sizes enable row level security;

revoke all on table public.product_colors from anon, authenticated;
revoke all on table public.product_sizes from anon, authenticated;
grant select, insert, update, delete on table public.product_colors to service_role;
grant select, insert, update, delete on table public.product_sizes to service_role;

comment on table public.product_colors is
  'Colour-level variants for internal InstaBot product records. Use colour stock fields only when that colour has no size children.';
comment on table public.product_sizes is
  'Size-level variants. color_id is null for size-only products and set when the size belongs to a specific colour.';
comment on column public.products.stock_quantity is
  'Physical stock for products without colour or size variants.';
comment on column public.products.expected_quantity is
  'Expected incoming stock for products without colour or size variants; not currently available stock.';
