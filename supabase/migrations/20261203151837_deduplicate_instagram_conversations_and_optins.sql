alter table public.customer_conversations
  add column if not exists restock_marketing_optin_requested_at timestamptz;

create unique index if not exists customer_conversations_platform_user_unique
  on public.customer_conversations(platform, platform_user_id);
