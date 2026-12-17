-- 1. Remove old demo/fake test orders
delete from public.orders where is_test = true;

-- 2. Allow authenticated customers to record their own paid order atomically (idempotent by payment_ref)
create or replace function public.place_paid_order(
  p_payment_ref text,
  p_customer_name text,
  p_phone text,
  p_email text,
  p_address jsonb,
  p_subtotal numeric,
  p_discount numeric,
  p_delivery_fee numeric,
  p_total numeric,
  p_items jsonb
) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_existing text;
  v_order_id uuid;
  v_order_no text;
  v_item jsonb;
begin
  if v_uid is null then
    raise exception 'Please log in to place your order.';
  end if;

  -- Idempotency: return existing order_no if this payment_ref was already saved
  select order_no into v_existing
  from public.orders
  where user_id = v_uid and (address->>'payment_ref') = p_payment_ref
  limit 1;

  if v_existing is not null then
    return v_existing;
  end if;

  v_order_no := 'ZV-' || nextval('public.order_no_seq');

  insert into public.orders (
    order_no, user_id, status, payment_status,
    customer_name, phone, email, address,
    subtotal, discount, delivery_fee, total, is_test
  ) values (
    v_order_no, v_uid, 'confirmed', 'paid',
    p_customer_name, p_phone, p_email,
    coalesce(p_address, '{}'::jsonb) || jsonb_build_object('payment_ref', p_payment_ref),
    coalesce(p_subtotal, 0), coalesce(p_discount, 0), coalesce(p_delivery_fee, 0), coalesce(p_total, 0),
    false
  ) returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb))
  loop
    insert into public.order_items (order_id, product_name, size, color, qty, price)
    values (
      v_order_id,
      coalesce(v_item->>'product_name', 'Product'),
      v_item->>'size',
      v_item->>'color',
      greatest(1, coalesce((v_item->>'qty')::int, 1)),
      coalesce((v_item->>'price')::numeric, 0)
    );
  end loop;

  insert into public.order_events (order_id, status, location, note, customer_visible)
  values (v_order_id, 'confirmed', 'Online', 'Your Order has been placed. Payment received via UPI.', true);

  return v_order_no;
end $$;

revoke all on function public.place_paid_order(text, text, text, text, jsonb, numeric, numeric, numeric, numeric, jsonb) from public;
grant execute on function public.place_paid_order(text, text, text, text, jsonb, numeric, numeric, numeric, numeric, jsonb) to authenticated;
