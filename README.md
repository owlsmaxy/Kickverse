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

## Stage 5 — Testing and deployment

### Before production

1. Run `supabase/schema.sql`, then `supabase/seed.sql` in the Supabase SQL Editor.
2. Confirm the project URL and publishable key in `config.js`.
3. Turn off public email sign-ups.
4. Create the first admin account in Authentication, then run `supabase/first_admin.sql` with that account's UUID.
5. Review the seed delivery fees and WhatsApp number. Replace the starter data where needed.
6. Test in a private/incognito browser while signed out:
   - the storefront loads live products
   - a sold-out size cannot be selected
   - cart quantity cannot exceed stock
   - checkout loads all available counties
   - delivery and total update correctly
   - direct attempts to change products or stock are denied
7. Test in a normal browser while signed in as the admin:
   - sign-in is accepted only for the allowlisted account
   - product, photo, variant and stock changes save
   - CSV preview rejects invalid rows
   - order status changes work
   - confirming an order deducts stock
   - cancelling a confirmed or processing order restores stock
   - county, WhatsApp and opening-hour changes persist

### Browser smoke test

Open the site through VS Code Live Server, not by double-clicking the HTML files. Check the desktop and mobile layouts, then add a pair to the bag and open checkout. A live database test should place a real test order, open WhatsApp, and leave it visible for the admin in the Orders view.

If a live request returns `401` or `404`, stop before deployment and verify that the SQL files were run, the public key belongs to this project, RLS policies are active, and the project Data API is enabled.

### Deploy

KICKVERSE is a static HTML/CSS/JavaScript site. Deploy `index.html`, `styles.css`, `app.js`, `admin.html`, `admin.css`, `admin.js`, and `config.js` to any static host. Add the production domain to Supabase Authentication redirects where sign-in is required.

Do not upload a `.env`, `.env.local`, `DATABASE_URL`, service-role key, or secret file. The repository ignores local environment files, but `config.js` must contain only the public project URL and publishable key.
