# KICKVERSE — Setup guide

## Project files

```text
shoe-website/
├── index.html
├── styles.css
├── app.js
├── config.js
├── admin.html
├── admin.css
├── admin.js
├── README.md
└── supabase/
    ├── schema.sql
    ├── seed.sql
    └── first_admin.sql
```

## Set up a new Supabase project

1. Create a **new Supabase project** for KICKVERSE.
2. In the Supabase Dashboard, open **SQL Editor**. Run `supabase/schema.sql`, then run `supabase/seed.sql`.
3. In **Project Settings → API** (or **Data API**), copy the project URL and the public `anon`/publishable key into `config.js`.
   - These are placeholders until you replace them.
   - Never put a `service_role` or secret key in this website.
4. Open this folder in VS Code and run it using **Live Server**. The storefront should load the nine starter catalog products from Supabase. If the placeholders remain, it clearly displays the demo catalog instead.
5. To prepare the authorised admin record, turn off public sign-ups in **Authentication → Providers**, create the admin user in **Authentication → Users**, replace the UUID in `supabase/first_admin.sql`, and run it in SQL Editor. Do not run that file with its placeholder unchanged.

The schema enables RLS, permits public reads only for active catalog data and available delivery counties, and restricts writes and order access to authorised admins. Product images have a public-read Storage bucket with admin-only upload, update, and delete policies.

`place_order` calculates item prices and the county delivery fee from database rows and validates requested size/colour stock. `admin_update_order_status` checks stock again and deducts it atomically when an admin confirms an order; cancelling a confirmed or processing order restores the stock. Stage 4 will connect the customer checkout to `place_order`.

The starter county fees in `seed.sql` are examples (Nairobi KSh 350, other counties KSh 600); review them before taking real orders. Starter product photos use remote image URLs. The created Storage bucket is ready for admin-uploaded images in a later stage.

Typography uses a shared rem-based scale in `styles.css`, with responsive tokens for the display and section headings.

## Stage 3 — Admin dashboard

Open `admin.html` in Live Server. Sign in with the Auth account that you added to `admin_users`; the page has no sign-up flow and verifies the allowlist before showing the dashboard. The dashboard can edit products, photos, variants and stock, manage brands/categories, update order status, edit county fees and availability, and update WhatsApp/opening-hour settings. Product CSV imports show a validation preview before writes; exports include one row per variant.

The app only uses the public key in `config.js`. Supabase RLS remains the authority for writes; hiding the dashboard is not treated as an access control. If Supabase is still using placeholders, the admin sign-in screen will explain that setup is needed. The dashboard layout, placeholder-config state, storefront product selection, cart, and mobile overflow were checked locally. Live sign-in, database writes, Storage uploads, RLS behaviour, and order-status stock updates still need a configured Supabase project and admin account to test.

## Stage 4 — Checkout

The storefront bag now opens a complete checkout form for name, phone, county, delivery address and notes. Available counties and fees are loaded from Supabase. Submitting calls `place_order`, which validates stock and county availability, calculates prices and delivery from database rows, and creates the order and order items atomically.

After Supabase saves the order, the browser opens WhatsApp with the item sizes, colours, quantities, delivery fee and total. The local bag is cleared only after the database call succeeds. Stock is not reduced at checkout; it is reduced by `admin_update_order_status` when an admin confirms the order.
