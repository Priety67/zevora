-- ZEVORA part 5: orders, items, tracking timeline, returns. Run once in Supabase SQL Editor.
create sequence if not exists public.order_no_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique,
  user_id uuid not null references auth.users(id) on delete restrict,
  status text not null default 'confirmed' check (status in ('confirmed','processing','packed','shipped','in_transit','out_for_delivery','delivered','cancelled','returned')),
  payment_status text not null default 'paid' check (payment_status in ('pending','paid','failed','refunded')),
  customer_name text, phone text, email text,
  address jsonb not null default '{}'::jsonb,
  subtotal numeric(10,2) not null, discount numeric(10,2) not null default 0, delivery_fee numeric(10,2) not null default 0, total numeric(10,2) not null,
  courier text, awb text, tracking_url text, expected_delivery date,
  is_test boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on public.orders(user_id);
create index on public.orders(created_at desc);
create index on public.orders(status);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_name text not null, size text, color text,
  qty int not null default 1 check (qty > 0), price numeric(10,2) not null
);
create index on public.order_items(order_id);

create table public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null, location text, note text,
  customer_visible boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.order_events(order_id, created_at desc);

create table public.return_requests (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reason text, status text not null default 'requested' check (status in ('requested','approved','rejected','received','refunded')),
  created_at timestamptz not null default now()
);
create index on public.return_requests(order_id);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;
alter table public.return_requests enable row level security;

create policy "orders read" on public.orders for select to authenticated using (user_id = auth.uid() or public.has_role(array['order_manager','analyst']));
create policy "orders admin insert" on public.orders for insert to authenticated with check (public.has_role(array['order_manager']));
create policy "orders admin update" on public.orders for update to authenticated using (public.has_role(array['order_manager'])) with check (public.has_role(array['order_manager']));

create policy "items read" on public.order_items for select to authenticated using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.has_role(array['order_manager','analyst']))));
create policy "items admin write" on public.order_items for all to authenticated using (public.has_role(array['order_manager'])) with check (public.has_role(array['order_manager']));

create policy "events read" on public.order_events for select to authenticated using (
  exists (select 1 from public.orders o where o.id = order_id and ((o.user_id = auth.uid() and customer_visible) or public.has_role(array['order_manager','analyst']))));
create policy "events admin write" on public.order_events for all to authenticated using (public.has_role(array['order_manager'])) with check (public.has_role(array['order_manager']));

create policy "returns read" on public.return_requests for select to authenticated using (user_id = auth.uid() or public.has_role(array['order_manager','analyst']));
create policy "returns customer insert" on public.return_requests for insert to authenticated with check (
  user_id = auth.uid() and exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid() and o.status = 'delivered'));
create policy "returns admin update" on public.return_requests for update to authenticated using (public.has_role(array['order_manager'])) with check (public.has_role(array['order_manager']));

grant select, insert, update on public.orders to authenticated;
grant select, insert, update, delete on public.order_items, public.order_events to authenticated;
grant select, insert, update on public.return_requests to authenticated;

-- Order numbers (ZV-1001, ZV-1002 ...) can only be issued to order managers.
create function public.next_order_no() returns text
language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(array['order_manager']) then raise exception 'not allowed'; end if;
  return 'ZV-' || nextval('public.order_no_seq');
end $$;
revoke all on function public.next_order_no() from public;
grant execute on function public.next_order_no() to authenticated;
