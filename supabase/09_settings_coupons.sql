-- Store settings (active season, active payment gateway) & coupons
create table if not exists public.store_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.store_settings enable row level security;

create policy "settings public read" on public.store_settings
  for select to anon, authenticated using (true);

create policy "settings admin write" on public.store_settings
  for all to authenticated
  using (public.has_role(array['super_admin', 'product_manager']))
  with check (public.has_role(array['super_admin', 'product_manager']));

insert into public.store_settings (key, value) values
  ('payment_gateway', '{"active": "famgateway"}'::jsonb),
  ('active_season', '{"season": "winter"}'::jsonb)
on conflict (key) do nothing;

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null default 'percent' check (discount_type in ('percent', 'flat')),
  discount_value numeric(10,2) not null check (discount_value > 0),
  min_order numeric(10,2) not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.coupons enable row level security;

create policy "coupons public read active" on public.coupons
  for select to anon, authenticated using (active = true or public.has_role(array['super_admin', 'product_manager']));

create policy "coupons admin write" on public.coupons
  for all to authenticated
  using (public.has_role(array['super_admin', 'product_manager']))
  with check (public.has_role(array['super_admin', 'product_manager']));

grant select on public.store_settings, public.coupons to anon, authenticated;
grant insert, update, delete on public.store_settings, public.coupons to authenticated;
