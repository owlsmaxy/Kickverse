-- Optional KICKVERSE starter catalog and Kenyan delivery defaults.
-- Run after schema.sql. The county fees are examples and should be reviewed.

begin;

insert into public.brands (name, slug) values
  ('Nike', 'nike'),
  ('Adidas', 'adidas'),
  ('New Balance', 'new-balance'),
  ('Converse', 'converse'),
  ('KICKVERSE', 'kickverse'),
  ('Timberland', 'timberland'),
  ('Puma', 'puma')
on conflict (slug) do update set name = excluded.name, is_active = true;

insert into public.categories (name, slug) values
  ('Sneakers', 'sneakers'),
  ('Official shoes', 'official-shoes'),
  ('Boots', 'boots'),
  ('Sandals', 'sandals'),
  ('Heels', 'heels'),
  ('Sports shoes', 'sports-shoes')
on conflict (slug) do update set name = excluded.name, is_active = true;

insert into public.products (
  id, name, brand_id, category_id, gender, price, discount_price,
  description, is_new, sort_order
)
select seed.id, seed.name, brands.id, categories.id, seed.gender,
       seed.price, seed.discount_price, seed.description, seed.is_new, seed.sort_order
from (values
  ('air-motion-01', 'Air Motion 01', 'nike', 'sneakers', 'men', 14500::numeric, 11900::numeric, 'A familiar favorite with a fresh feel. Lightweight cushioning and a clean, versatile shape make this pair ready for everyday wear.', true, 1),
  ('court-low-classic', 'Court Low Classic', 'adidas', 'sneakers', 'unisex', 12800::numeric, null::numeric, 'Clean court lines, soft padding and a timeless low-profile silhouette. An easy everyday staple, wherever your day takes you.', true, 2),
  ('cloud-runner', 'Cloud Runner', 'new-balance', 'sports-shoes', 'women', 16900::numeric, 14900::numeric, 'Responsive cushioning meets a breathable upper for smooth miles and all-day comfort. Built for the run, styled for the rest of the day.', false, 3),
  ('heritage-high', 'Heritage High', 'converse', 'sneakers', 'unisex', 11200::numeric, null::numeric, 'A high-top icon with durable canvas, a cushioned footbed and unmistakable throwback energy. Wear it your way, season after season.', false, 4),
  ('city-leather', 'City Leather Lace-Up', 'kickverse', 'official-shoes', 'men', 15600::numeric, null::numeric, 'A refined lace-up with a smooth finish and a comfortable, supportive sole. Smart enough for the office, relaxed enough for after hours.', true, 5),
  ('trail-ground', 'Trail Ground Boot', 'timberland', 'boots', 'men', 22400::numeric, 19900::numeric, 'A rugged everyday boot with a sturdy tread, padded collar and a dependable feel. Made for city streets and weekend escapes alike.', false, 6),
  ('everyday-slide', 'Everyday Slide', 'puma', 'sandals', 'women', 6800::numeric, 5400::numeric, 'Easy on, easy out. A cushioned footbed and supportive strap make this slide your go-to for slow mornings and sunny afternoons.', false, 7),
  ('studio-heel', 'Studio Block Heel', 'kickverse', 'heels', 'women', 9800::numeric, null::numeric, 'A modern block heel with a softly cushioned insole and a secure fit. A little lift, a lot of confidence.', true, 8),
  ('junior-sprint', 'Junior Sprint', 'nike', 'sports-shoes', 'kids', 8500::numeric, 7200::numeric, 'Light, comfortable and ready for the playground. A flexible sole and easy on-and-off fit keep little feet moving.', true, 9)
) as seed(id, name, brand_slug, category_slug, gender, price, discount_price, description, is_new, sort_order)
join public.brands on brands.slug = seed.brand_slug
join public.categories on categories.slug = seed.category_slug
on conflict (id) do update set
  name = excluded.name,
  brand_id = excluded.brand_id,
  category_id = excluded.category_id,
  gender = excluded.gender,
  price = excluded.price,
  discount_price = excluded.discount_price,
  description = excluded.description,
  is_new = excluded.is_new,
  is_active = true,
  sort_order = excluded.sort_order;

with catalog(product_id, image_urls) as (
  values
  ('air-motion-01', array[
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=75&sat=-35',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=75&hue=40'
  ]),
  ('court-low-classic', array[
    'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=700&q=75&sat=-25',
    'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=700&q=75&hue=30'
  ]),
  ('cloud-runner', array[
    'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=700&q=75&sat=-25',
    'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=700&q=75&hue=30'
  ]),
  ('heritage-high', array[
    'https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?auto=format&fit=crop&w=700&q=75&sat=-30',
    'https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?auto=format&fit=crop&w=700&q=75&hue=25'
  ]),
  ('city-leather', array[
    'https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&w=700&q=75&sat=-25',
    'https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&w=700&q=75&hue=20'
  ]),
  ('trail-ground', array[
    'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=700&q=75&sat=-25',
    'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=700&q=75&hue=20'
  ]),
  ('everyday-slide', array[
    'https://images.unsplash.com/photo-1603487742131-4160ec999306?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1603487742131-4160ec999306?auto=format&fit=crop&w=700&q=75&sat=-30',
    'https://images.unsplash.com/photo-1603487742131-4160ec999306?auto=format&fit=crop&w=700&q=75&hue=25'
  ]),
  ('studio-heel', array[
    'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=700&q=75&sat=-25',
    'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=700&q=75&hue=25'
  ]),
  ('junior-sprint', array[
    'https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=700&q=75&sat=-25',
    'https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=700&q=75&hue=25'
  ])
)
insert into public.product_photos (product_id, image_url, alt_text, sort_order)
select catalog.product_id, photo.image_url, 'KICKVERSE product photo', photo.position::integer
from catalog
cross join lateral unnest(catalog.image_urls) with ordinality as photo(image_url, position)
on conflict (product_id, sort_order) do update
set image_url = excluded.image_url, alt_text = excluded.alt_text;

insert into public.product_variants (product_id, size, color, stock)
values
  ('air-motion-01', 40, 'Red', 2), ('air-motion-01', 41, 'Red', 4), ('air-motion-01', 42, 'Red', 3), ('air-motion-01', 43, 'Red', 0), ('air-motion-01', 42, 'Black', 3),
  ('court-low-classic', 38, 'White', 2), ('court-low-classic', 39, 'White', 3), ('court-low-classic', 40, 'White', 4), ('court-low-classic', 41, 'White', 2), ('court-low-classic', 42, 'White', 2),
  ('cloud-runner', 37, 'Grey', 2), ('cloud-runner', 38, 'Grey', 3), ('cloud-runner', 39, 'Grey', 2), ('cloud-runner', 40, 'Grey', 0), ('cloud-runner', 38, 'Blue', 2),
  ('heritage-high', 39, 'Black', 4), ('heritage-high', 40, 'Black', 2), ('heritage-high', 41, 'Black', 1), ('heritage-high', 42, 'Black', 3),
  ('city-leather', 40, 'Brown', 2), ('city-leather', 41, 'Brown', 4), ('city-leather', 42, 'Brown', 3), ('city-leather', 43, 'Brown', 1),
  ('trail-ground', 40, 'Wheat', 2), ('trail-ground', 41, 'Wheat', 1), ('trail-ground', 42, 'Wheat', 3), ('trail-ground', 43, 'Wheat', 2),
  ('everyday-slide', 36, 'Black', 3), ('everyday-slide', 37, 'Black', 5), ('everyday-slide', 38, 'Black', 4), ('everyday-slide', 39, 'Black', 2),
  ('studio-heel', 36, 'Nude', 2), ('studio-heel', 37, 'Nude', 3), ('studio-heel', 38, 'Nude', 2), ('studio-heel', 39, 'Nude', 1),
  ('junior-sprint', 30, 'Blue', 3), ('junior-sprint', 31, 'Blue', 2), ('junior-sprint', 32, 'Blue', 3), ('junior-sprint', 33, 'Blue', 1)
on conflict do nothing;

insert into public.delivery_zones (county_name, fee, is_available)
values
  ('Mombasa', 600, true), ('Kwale', 600, true), ('Kilifi', 600, true), ('Tana River', 600, true), ('Lamu', 600, true),
  ('Taita Taveta', 600, true), ('Garissa', 600, true), ('Wajir', 600, true), ('Mandera', 600, true), ('Marsabit', 600, true),
  ('Isiolo', 600, true), ('Meru', 600, true), ('Tharaka-Nithi', 600, true), ('Embu', 600, true), ('Kitui', 600, true),
  ('Machakos', 600, true), ('Makueni', 600, true), ('Nyandarua', 600, true), ('Nyeri', 600, true), ('Kirinyaga', 600, true),
  ('Murang''a', 600, true), ('Kiambu', 600, true), ('Turkana', 600, true), ('West Pokot', 600, true), ('Samburu', 600, true),
  ('Trans Nzoia', 600, true), ('Uasin Gishu', 600, true), ('Elgeyo-Marakwet', 600, true), ('Nandi', 600, true), ('Baringo', 600, true),
  ('Laikipia', 600, true), ('Nakuru', 600, true), ('Narok', 600, true), ('Kajiado', 600, true), ('Kericho', 600, true),
  ('Bomet', 600, true), ('Kakamega', 600, true), ('Vihiga', 600, true), ('Bungoma', 600, true), ('Busia', 600, true),
  ('Siaya', 600, true), ('Kisumu', 600, true), ('Homa Bay', 600, true), ('Migori', 600, true), ('Kisii', 600, true),
  ('Nyamira', 600, true), ('Nairobi', 350, true)
on conflict (county_name) do nothing;

insert into public.site_settings (setting_key, setting_value)
values
  ('whatsapp_number', '"254142914469"'::jsonb),
  ('opening_hours', '{"timezone":"Africa/Nairobi","open":"09:00","close":"21:00"}'::jsonb)
on conflict (setting_key) do nothing;

commit;
