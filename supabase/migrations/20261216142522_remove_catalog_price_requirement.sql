alter table public.products alter column price drop not null;
comment on column public.products.price is 'Legacy unused field. Sale price is entered per order line and stored in order_items.unit_price.';
