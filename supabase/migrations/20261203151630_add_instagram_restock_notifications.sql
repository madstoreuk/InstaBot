alter table public.products
  add column if not exists restock_cycle integer not null default 0
  check (restock_cycle >= 0);

create table if not exists public.restock_subscriptions (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  instagram_user_id text not null,
  status text not null default 'active'
    check (status in ('active', 'cancelled', 'notified')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  cancelled_at timestamptz,
  notified_at timestamptz
);

create unique index if not exists restock_subscriptions_active_unique
  on public.restock_subscriptions(product_id, instagram_user_id)
  where status = 'active';

create index if not exists restock_subscriptions_product_status_idx
  on public.restock_subscriptions(product_id, status);

create table if not exists public.instagram_marketing_tokens (
  id uuid primary key default gen_random_uuid(),
  instagram_user_id text not null,
  token_hash text not null unique,
  token_ciphertext text not null,
  token_iv text not null,
  token_auth_tag text not null,
  title text not null,
  token_expires_at timestamptz,
  next_eligible_at timestamptz,
  status text not null default 'active'
    check (status in ('active', 'revoked', 'expired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists instagram_marketing_tokens_user_status_idx
  on public.instagram_marketing_tokens(instagram_user_id, status, next_eligible_at);

create table if not exists public.restock_notification_jobs (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid not null references public.restock_subscriptions(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  stock_cycle integer not null check (stock_cycle > 0),
  status text not null default 'pending'
    check (status in ('pending', 'sending', 'sent', 'blocked', 'failed')),
  send_method text
    check (send_method is null or send_method in ('standard_window', 'marketing_messages')),
  attempt_count integer not null default 0 check (attempt_count >= 0),
  message_id text,
  last_error text,
  scheduled_at timestamptz not null default now(),
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(subscription_id, stock_cycle)
);

create index if not exists restock_notification_jobs_pending_idx
  on public.restock_notification_jobs(status, scheduled_at)
  where status in ('pending', 'failed');

alter table public.restock_subscriptions enable row level security;
alter table public.instagram_marketing_tokens enable row level security;
alter table public.restock_notification_jobs enable row level security;

revoke all on table public.restock_subscriptions from anon, authenticated;
revoke all on table public.instagram_marketing_tokens from anon, authenticated;
revoke all on table public.restock_notification_jobs from anon, authenticated;

grant select, insert, update, delete on table public.restock_subscriptions to service_role;
grant select, insert, update, delete on table public.instagram_marketing_tokens to service_role;
grant select, insert, update, delete on table public.restock_notification_jobs to service_role;
