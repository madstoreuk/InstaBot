alter table public.products
  add column if not exists supplier_url text,
  add column if not exists supplier_source text,
  add column if not exists product_facts jsonb not null default '[]'::jsonb;

alter table public.products
  add constraint products_product_facts_is_array
  check (jsonb_typeof(product_facts) = 'array');
