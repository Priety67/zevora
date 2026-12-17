-- Run once in Supabase SQL Editor before using the admin Products screen.
alter table public.products add column if not exists category_name text;
