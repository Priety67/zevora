-- Add per-product delivery fee (0 = Free delivery, > 0 = Paid delivery charge in Rs., NULL = store default)
alter table public.products add column if not exists delivery_fee numeric(10,2) default null;
