-- Push notifications: device tokens and a history of messages sent. Run once in Supabase SQL Editor.
create table public.push_tokens (
  token text primary key,
  user_id uuid references auth.users(id) on delete set null,
  platform text not null default 'web',
  created_at timestamptz not null default now()
);
create table public.push_messages (
  id uuid primary key default gen_random_uuid(),
  title text not null, body text not null, link text,
  sent int not null default 0, failed int not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.push_tokens enable row level security;
alter table public.push_messages enable row level security;

-- Any visitor can register their own device; only admins can see or remove tokens.
create policy "push token register" on public.push_tokens for insert to anon, authenticated with check (user_id is null or user_id = auth.uid());
create policy "push token admin read" on public.push_tokens for select to authenticated using (public.has_role(array['product_manager','order_manager']));
create policy "push token admin delete" on public.push_tokens for delete to authenticated using (public.has_role(array['product_manager','order_manager']));
create policy "push messages admin" on public.push_messages for all to authenticated using (public.has_role(array['product_manager'])) with check (public.has_role(array['product_manager']));

grant insert on public.push_tokens to anon, authenticated;
grant select, delete on public.push_tokens to authenticated;
grant select, insert on public.push_messages to authenticated;
