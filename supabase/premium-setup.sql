-- Review and apply only in the existing DocNexa project after access is granted.
-- Server-owned checkout records; no direct anon/authenticated access.
create table if not exists public.docnexa_chrome_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null check (plan in ('monthly','yearly')),
  request_id uuid not null unique default gen_random_uuid(),
  paypal_id text unique,
  created_at timestamptz not null default now()
);
alter table public.docnexa_chrome_subscriptions enable row level security;
revoke all on public.docnexa_chrome_subscriptions from anon, authenticated;
grant select, insert, update, delete on public.docnexa_chrome_subscriptions to service_role;
