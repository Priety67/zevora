# Zevora
Run: `npm install && npm run dev` (Node 18.18+). URLs are clean: no .html, .php, .ajax or .json in any page route.

## What works now
Animated home, shop with search/filters/sort, audience + season + trending/new/best pages, product page, bag and wishlist (saved in the browser), checkout address form with optional "use my location" + map, login/register forms (Terms box unchecked by default), track order timeline, policy pages.

## What you connect next
- Products: edit `src/lib/data.ts` (shapes stay), later replace with Supabase queries. Images: put URLs in each product's `images`.
- Brand, nav, delivery rule: `src/config/brand.ts`.
- Auth, database, Razorpay, Turnstile, admin panel, shipments: not built yet. Buttons for these say so instead of faking success.
