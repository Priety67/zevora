-- ZEVORA core schema, part 1 (accounts, roles, terms consent, catalog, settings, image buckets).
-- Run once in Supabase: SQL Editor > New query > paste all > Run.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text, phone text,
  created_at timestamptz not null default now()
);
create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('super_admin','product_manager','order_manager','analyst')),
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);
create table public.terms_acceptance (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  policy_version text not null,
  accepted_at timestamptz not null default now()
);
create index on public.terms_acceptance(user_id);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null, slug text not null unique,
  audience text check (audience in ('men','women','kids')),
  sort int not null default 0,
  created_at timestamptz not null default now()
);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, name text not null, sku text unique,
  description text,
  category_id uuid references public.categories(id) on delete set null,
  audience text not null check (audience in ('men','women','kids')),
  season text not null default 'all' check (season in ('winter','summer','monsoon','all')),
  price numeric(10,2) not null check (price >= 0),
  mrp numeric(10,2) not null check (mrp >= 0),
  material text, care text,
  images text[] not null default '{}',
  featured boolean not null default false, trending boolean not null default false,
  best_seller boolean not null default false, new_arrival boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on public.products(audience, season) where published;
create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size text not null, color_name text not null, color_hex text,
  stock int not null default 0 check (stock >= 0),
  sku text unique,
  unique (product_id, size, color_name)
);
create table public.banners (
  id uuid primary key default gen_random_uuid(),
  title text, subtitle text, image_url text, link text, season text,
  active boolean not null default true, sort int not null default 0
);
create table public.site_settings (
  key text primary key, value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Role check used by every policy. Super admin passes every check.
create function public.has_role(roles text[]) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles
    where user_id = auth.uid() and (role = 'super_admin' or role = any(roles)));
$$;

-- On sign-up: create profile and record Terms acceptance (version + time) saved server-side.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''));
  if (new.raw_user_meta_data->>'terms_accepted') = 'true' then
    insert into public.terms_acceptance(user_id, policy_version)
    values (new.id, coalesce(new.raw_user_meta_data->>'terms_version','unknown'));
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Row Level Security on everything
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.terms_acceptance enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.banners enable row level security;
alter table public.site_settings enable row level security;

create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid() or public.has_role(array['order_manager']));
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "own roles read" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_role('{}'));
create policy "super admin manages roles" on public.user_roles for all to authenticated using (public.has_role('{}')) with check (public.has_role('{}'));
create policy "own terms read" on public.terms_acceptance for select to authenticated using (user_id = auth.uid() or public.has_role('{}'));
create policy "own terms insert" on public.terms_acceptance for insert to authenticated with check (user_id = auth.uid());

create policy "categories public read" on public.categories for select using (true);
create policy "categories admin write" on public.categories for all to authenticated using (public.has_role(array['product_manager'])) with check (public.has_role(array['product_manager']));
create policy "products public read" on public.products for select using (published or public.has_role(array['product_manager','order_manager','analyst']));
create policy "products admin write" on public.products for all to authenticated using (public.has_role(array['product_manager'])) with check (public.has_role(array['product_manager']));
create policy "variants public read" on public.product_variants for select using (
  public.has_role(array['product_manager','order_manager','analyst'])
  or exists (select 1 from public.products p where p.id = product_id and p.published));
create policy "variants admin write" on public.product_variants for all to authenticated using (public.has_role(array['product_manager'])) with check (public.has_role(array['product_manager']));
create policy "banners public read" on public.banners for select using (active or public.has_role(array['product_manager']));
create policy "banners admin write" on public.banners for all to authenticated using (public.has_role(array['product_manager'])) with check (public.has_role(array['product_manager']));
create policy "settings public read" on public.site_settings for select using (true);
create policy "settings admin write" on public.site_settings for all to authenticated using (public.has_role('{}')) with check (public.has_role('{}'));

-- Table access (needed because "grant API access automatically" was switched off). RLS still decides each row.
grant select on public.categories, public.products, public.product_variants, public.banners, public.site_settings to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.product_variants, public.banners, public.site_settings to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, delete on public.user_roles to authenticated;
grant select, insert on public.terms_acceptance to authenticated;

-- Image buckets: public read, upload only by admins, max 2 MB, images only
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('products','products',true,2097152,array['image/jpeg','image/png','image/webp']),
  ('banners','banners',true,2097152,array['image/jpeg','image/png','image/webp']),
  ('categories','categories',true,2097152,array['image/jpeg','image/png','image/webp']),
  ('brand-assets','brand-assets',true,2097152,array['image/jpeg','image/png','image/webp','image/svg+xml'])
on conflict (id) do nothing;
create policy "zevora images read" on storage.objects for select using (bucket_id in ('products','banners','categories','brand-assets'));
create policy "zevora images insert" on storage.objects for insert to authenticated with check (bucket_id in ('products','banners','categories','brand-assets') and public.has_role(array['product_manager']));
create policy "zevora images update" on storage.objects for update to authenticated using (bucket_id in ('products','banners','categories','brand-assets') and public.has_role(array['product_manager']));
create policy "zevora images delete" on storage.objects for delete to authenticated using (bucket_id in ('products','banners','categories','brand-assets') and public.has_role(array['product_manager']));
