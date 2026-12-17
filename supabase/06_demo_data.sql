-- TEST DATA: 3 demo banners + 30 fake orders (marked is_test) spread over the last ~5 weeks, with tracking events and a few returns.
-- Needs 05_orders.sql and 04_banners.sql first, and your admin account registered. Remove later with:
--   delete from public.orders where is_test;   delete from public.banners where image_url like '/demo/%';

insert into public.banners (title, subtitle, cta_text, link, image_url, mobile_image_url, active, sort) values
  ('Winter is here', 'Warm layers for every mood', 'Shop winter', '/collections/winter', '/demo/banner-winter-d.jpg', '/demo/banner-winter-m.jpg', true, 100),
  ('Summer, but make it loud', 'Light fabrics, bright colour', 'Shop summer', '/collections/summer', '/demo/banner-summer-d.jpg', '/demo/banner-summer-m.jpg', true, 101),
  ('Rain ready', 'Quick-dry fits for wet days', 'Shop monsoon', '/collections/monsoon', '/demo/banner-monsoon-d.jpg', '/demo/banner-monsoon-m.jpg', true, 102);

do $$
declare uid uuid;
begin
  select id into uid from auth.users where email = 'rohitgandu6996@gmail.com' limit 1;
  if uid is null then raise exception 'Register on the website with rohitgandu6996@gmail.com first'; end if;
  if exists (select 1 from public.orders where is_test) then raise exception 'Demo orders already exist. Delete them first.'; end if;

  insert into public.orders (order_no, user_id, status, payment_status, customer_name, phone, email, address, subtotal, discount, delivery_fee, total, courier, awb, tracking_url, expected_delivery, is_test, created_at, updated_at)
  select 'ZV-' || nextval('public.order_no_seq'), uid, s.st,
    case when s.st in ('cancelled','returned') then 'refunded' else 'paid' end,
    'Test Customer', '9999999999', 'test@example.com',
    jsonb_build_object('name','Test Customer','phone','9999999999','line1','12 Test Street','city','Bokaro Steel City','state','Jharkhand','pin','827001'),
    s.sub, round(s.sub * 0.1), case when s.sub >= 1999 then 0 else 99 end,
    s.sub - round(s.sub * 0.1) + case when s.sub >= 1999 then 0 else 99 end,
    case when s.st in ('shipped','in_transit','out_for_delivery','delivered','returned') then 'Shadowfax' end,
    case when s.st in ('shipped','in_transit','out_for_delivery','delivered','returned') then 'TEST' || (100000 + s.n) end,
    case when s.st in ('shipped','in_transit','out_for_delivery','delivered','returned') then 'https://example.com/track/TEST' || (100000 + s.n) end,
    case when s.st in ('shipped','in_transit','out_for_delivery','delivered','returned') then (s.created + interval '6 days')::date end,
    true, s.created, s.created
  from (
    select n,
      (array['confirmed','processing','packed','shipped','in_transit','out_for_delivery','delivered','delivered','delivered','delivered','cancelled','returned'])[1 + floor(random() * 12)::int] as st,
      (array[999,1899,3499,1799,2199,1199])[1 + floor(random() * 6)::int] as sub,
      now() - (random() * 34 || ' days')::interval - (random() * 20 || ' hours')::interval as created
    from generate_series(1, 30) n
  ) s;

  insert into public.order_items (order_id, product_name, size, color, qty, price)
  select o.id,
    case o.subtotal when 999 then 'Oversized Heavy Tee' when 1899 then 'Fleece Pullover Hoodie' when 3499 then 'Quilted Puffer Jacket'
                    when 1799 then 'Flowy Midi Dress' when 2199 then 'Relaxed Fit Denim' else 'Kids Rain Jacket' end,
    'M', 'Black', 1, o.subtotal
  from public.orders o where o.is_test;

  insert into public.order_events (order_id, status, location, note, customer_visible, created_at)
  select o.id, f.s,
    case f.s when 'confirmed' then 'Online' when 'packed' then 'Warehouse' else null end,
    case f.s when 'confirmed' then 'Payment received' when 'packed' then 'Packed and ready for pickup' when 'shipped' then 'Handed to courier' when 'delivered' then 'Delivered to customer' else null end,
    true, least(now(), o.created_at + (f.ord - 1) * interval '9 hours')
  from public.orders o
  cross join lateral unnest(array['confirmed','processing','packed','shipped','in_transit','out_for_delivery','delivered']) with ordinality as f(s, ord)
  where o.is_test and f.ord <= coalesce(array_position(array['confirmed','processing','packed','shipped','in_transit','out_for_delivery','delivered'],
        case o.status when 'returned' then 'delivered' when 'cancelled' then 'confirmed' else o.status end), 1);

  insert into public.order_events (order_id, status, note, customer_visible, created_at)
  select o.id, 'cancelled', 'Cancelled at customer request', true, least(now(), o.created_at + interval '5 hours') from public.orders o where o.is_test and o.status = 'cancelled';
  insert into public.order_events (order_id, status, note, customer_visible, created_at)
  select o.id, 'returned', 'Return received and refunded', true, least(now(), o.created_at + interval '5 days') from public.orders o where o.is_test and o.status = 'returned';

  insert into public.return_requests (order_id, user_id, reason, status, created_at)
  select o.id, uid, 'Size did not fit', case when o.status = 'returned' then 'refunded' else 'requested' end, least(now(), o.created_at + interval '3 days')
  from public.orders o where o.is_test and (o.status = 'returned' or (o.status = 'delivered' and random() < 0.15));

  raise notice 'Demo data added.';
end $$;
