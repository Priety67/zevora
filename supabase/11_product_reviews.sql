-- Product reviews + verified buyer & order count RPC
create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_slug text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null,
  rating int not null check (rating between 1 and 5),
  comment text not null,
  verified boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists product_reviews_slug_idx on public.product_reviews(product_slug, created_at desc);

alter table public.product_reviews enable row level security;

create policy "reviews public read" on public.product_reviews
  for select to anon, authenticated using (true);

create policy "reviews buyer insert" on public.product_reviews
  for insert to authenticated with check (user_id = auth.uid());

grant select on public.product_reviews to anon, authenticated;
grant insert on public.product_reviews to authenticated;

create or replace function public.product_social_proof(p_name text)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_orders int := 0;
  v_bought boolean := false;
begin
  select coalesce(sum(oi.qty), 0)::int into v_orders
  from public.order_items oi
  join public.orders o on o.id = oi.order_id
  where o.is_test = false
    and o.payment_status = 'paid'
    and lower(oi.product_name) = lower(p_name);

  if v_uid is not null then
    select exists(
      select 1
      from public.order_items oi
      join public.orders o on o.id = oi.order_id
      where o.user_id = v_uid
        and o.payment_status = 'paid'
        and lower(oi.product_name) = lower(p_name)
    ) into v_bought;
  end if;

  return jsonb_build_object('orders_count', v_orders, 'can_review', v_bought);
end $$;

revoke all on function public.product_social_proof(text) from public;
grant execute on function public.product_social_proof(text) to anon, authenticated;

notify pgrst, 'reload schema';
