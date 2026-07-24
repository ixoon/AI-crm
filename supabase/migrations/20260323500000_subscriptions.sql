-- PayPal subscription support: store subscription id on companies + key/value app settings

alter table public.companies
  add column if not exists paypal_subscription_id text;

create index if not exists companies_paypal_subscription_idx
  on public.companies (paypal_subscription_id);

-- Server-only settings (e.g. cached PayPal plan/product ids). Accessed via service role.
create table if not exists public.app_settings (
  key        text primary key,
  value      text,
  updated_at timestamptz not null default now()
);

alter table public.app_settings enable row level security;
-- No policies on purpose: only the service-role key (server) may read/write.
