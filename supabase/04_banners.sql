-- Run once in Supabase SQL Editor before using the admin Banners screen.
alter table public.banners add column if not exists mobile_image_url text;
alter table public.banners add column if not exists cta_text text;
