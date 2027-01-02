-- KICKVERSE schema for a new Supabase project.
-- Safe to run again after a partial setup; this file never creates an admin.

begin;

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint brands_name_not_blank check (length(btrim(name)) > 0)
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint categories_name_not_blank check (length(btrim(name)) > 0)
);

create table if not exists public.products (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  brand_id uuid not null references public.brands(id) on delete restrict,
  category_id uuid not null references public.categories(id) on delete restrict,
  gender text not null check (gender in ('men', 'women', 'kids', 'unisex')),
  price numeric(10,2) not null check (price > 0),
  discount_price numeric(10,2),
  description text not null default '',
  is_new boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_name_not_blank check (length(btrim(name)) > 0),
  constraint products_discount_is_lower check (
    discount_price is null or (discount_price > 0 and discount_price < price)
  )
);

create table if not exists public.product_photos (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  image_url text not null,
  alt_text text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint product_photos_url_not_blank check (length(btrim(image_url)) > 0),
  constraint product_photos_order_unique unique (product_id, sort_order)
);

create table if not exists public.product_colorways (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  color text not null,
  image_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint product_colorways_color_not_blank check (length(btrim(color)) > 0),
  constraint product_colorways_url_not_blank check (
    image_url is null or length(btrim(image_url)) > 0
  )
);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  size numeric(4,1) not null check (size >= 10 and size <= 60),
  color text not null,
  stock integer not null default 0 check (stock >= 0),
  sku text unique,
  created_at timestamptz not null default now(),
  constraint product_variants_color_not_blank check (length(btrim(color)) > 0)
);

create unique index if not exists product_variants_product_size_color_key
  on public.product_variants (product_id, size, lower(color));
create unique index if not exists product_colorways_product_color_key
  on public.product_colorways (product_id, lower(color));

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.delivery_zones (
  county_name text primary key,
  fee numeric(10,2) not null check (fee >= 0),
  is_available boolean not null default true,
  updated_at timestamptz not null default now(),
  constraint delivery_zones_county_not_blank check (length(btrim(county_name)) > 0)
);

create table if not exists public.site_settings (
  setting_key text primary key,
  setting_value jsonb not null,
  updated_at timestamptz not null default now(),
  constraint site_settings_key_not_blank check (length(btrim(setting_key)) > 0)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  county_name text not null,
  delivery_address text not null,
  customer_notes text,
  subtotal numeric(10,2) not null check (subtotal >= 0),
  delivery_fee numeric(10,2) not null check (delivery_fee >= 0),
  total numeric(10,2) not null check (total = subtotal + delivery_fee),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orders_name_not_blank check (length(btrim(customer_name)) > 0),
  constraint orders_phone_not_blank check (length(btrim(customer_phone)) > 0),
  constraint orders_address_not_blank check (length(btrim(delivery_address)) > 0)
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  product_id text not null references public.products(id) on delete restrict,
  product_name text not null,
  brand_name text not null,
  eu_size numeric(4,1) not null,
  colour text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10,2) not null check (unit_price > 0),
  line_total numeric(10,2) not null check (line_total = unit_price * quantity),
  created_at timestamptz not null default now()
);

create index if not exists products_active_sort_idx on public.products (is_active, sort_order, created_at desc);
create index if not exists product_variants_product_idx on public.product_variants (product_id);
create index if not exists product_photos_product_sort_idx on public.product_photos (product_id, sort_order);
create index if not exists orders_status_created_idx on public.orders (status, created_at desc);
create index if not exists order_items_order_idx on public.order_items (order_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists delivery_zones_set_updated_at on public.delivery_zones;
create trigger delivery_zones_set_updated_at
before update on public.delivery_zones
for each row execute function public.set_updated_at();

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users as admins
    where admins.user_id = auth.uid()
      and admins.is_active
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.brands enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_photos enable row level security;
alter table public.product_colorways enable row level security;
alter table public.product_variants enable row level security;
alter table public.admin_users enable row level security;
alter table public.delivery_zones enable row level security;
alter table public.site_settings enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Public can read active brands" on public.brands;
create policy "Public can read active brands"
on public.brands for select to anon, authenticated
using (is_active or public.is_admin());

drop policy if exists "Admins manage brands" on public.brands;
create policy "Admins manage brands"
on public.brands for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read active categories" on public.categories;
create policy "Public can read active categories"
on public.categories for select to anon, authenticated
using (is_active or public.is_admin());

drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories"
on public.categories for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
on public.products for select to anon, authenticated
using (is_active or public.is_admin());

drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products"
on public.products for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read photos for active products" on public.product_photos;
create policy "Public can read photos for active products"
on public.product_photos for select to anon, authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.products
    where products.id = product_photos.product_id and products.is_active
  )
);

drop policy if exists "Admins manage product photos" on public.product_photos;
create policy "Admins manage product photos"
on public.product_photos for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read colorways for active products" on public.product_colorways;
create policy "Public can read colorways for active products"
on public.product_colorways for select to anon, authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.products
    where products.id = product_colorways.product_id and products.is_active
  )
);

drop policy if exists "Admins manage product colorways" on public.product_colorways;
create policy "Admins manage product colorways"
on public.product_colorways for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read variants for active products" on public.product_variants;
create policy "Public can read variants for active products"
on public.product_variants for select to anon, authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.products
    where products.id = product_variants.product_id and products.is_active
  )
);

drop policy if exists "Admins manage product variants" on public.product_variants;
create policy "Admins manage product variants"
on public.product_variants for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Users can read their own admin record" on public.admin_users;
create policy "Users can read their own admin record"
on public.admin_users for select to authenticated
using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Public can read available delivery counties" on public.delivery_zones;
create policy "Public can read available delivery counties"
on public.delivery_zones for select to anon, authenticated
using (is_available or public.is_admin());

drop policy if exists "Admins manage delivery counties" on public.delivery_zones;
create policy "Admins manage delivery counties"
on public.delivery_zones for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
on public.site_settings for select to anon, authenticated
using (true);

drop policy if exists "Admins manage site settings" on public.site_settings;
create policy "Admins manage site settings"
on public.site_settings for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins read orders" on public.orders;
create policy "Admins read orders"
on public.orders for select to authenticated
using (public.is_admin());

drop policy if exists "Admins read order items" on public.order_items;
create policy "Admins read order items"
on public.order_items for select to authenticated
using (public.is_admin());

grant select on public.brands, public.categories, public.products,
  public.product_photos, public.product_colorways, public.product_variants, public.delivery_zones,
  public.site_settings to anon, authenticated;
grant insert, update, delete on public.brands, public.categories, public.products,
  public.product_photos, public.product_colorways, public.product_variants, public.delivery_zones,
  public.site_settings to authenticated;
grant select on public.admin_users, public.orders, public.order_items to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'kickverse-product-images',
  'kickverse-product-images',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read KICKVERSE product images" on storage.objects;
create policy "Public can read KICKVERSE product images"
on storage.objects for select to anon, authenticated
using (bucket_id = 'kickverse-product-images');

drop policy if exists "Admins upload KICKVERSE product images" on storage.objects;
create policy "Admins upload KICKVERSE product images"
on storage.objects for insert to authenticated
with check (bucket_id = 'kickverse-product-images' and public.is_admin());

drop policy if exists "Admins update KICKVERSE product images" on storage.objects;
create policy "Admins update KICKVERSE product images"
on storage.objects for update to authenticated
using (bucket_id = 'kickverse-product-images' and public.is_admin())
with check (bucket_id = 'kickverse-product-images' and public.is_admin());

drop policy if exists "Admins delete KICKVERSE product images" on storage.objects;
create policy "Admins delete KICKVERSE product images"
on storage.objects for delete to authenticated
using (bucket_id = 'kickverse-product-images' and public.is_admin());

create or replace function public.place_order(
  p_customer_name text,
  p_phone text,
  p_county text,
  p_delivery_address text,
  p_notes text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_customer_name text := btrim(coalesce(p_customer_name, ''));
  v_phone text := btrim(coalesce(p_phone, ''));
  v_county_name text;
  v_delivery_address text := btrim(coalesce(p_delivery_address, ''));
  v_notes text := nullif(btrim(coalesce(p_notes, '')), '');
  v_delivery_fee numeric(10,2);
  v_order_id uuid;
  v_subtotal numeric(10,2) := 0;
  v_item record;
  v_raw_item jsonb;
  v_stock integer;
  v_product_id text;
  v_product_name text;
  v_brand_name text;
  v_size numeric(4,1);
  v_colour text;
  v_price numeric(10,2);
  v_quantity integer;
begin
  if length(v_customer_name) < 2 or length(v_customer_name) > 120 then
    raise exception using errcode = '22023', message = 'Enter a name between 2 and 120 characters.';
  end if;
  if length(regexp_replace(v_phone, '[^0-9]', '', 'g')) not between 9 and 15 then
    raise exception using errcode = '22023', message = 'Enter a valid phone number.';
  end if;
  if length(v_delivery_address) < 5 or length(v_delivery_address) > 400 then
    raise exception using errcode = '22023', message = 'Enter a delivery address between 5 and 400 characters.';
  end if;
  if v_notes is not null and length(v_notes) > 1000 then
    raise exception using errcode = '22023', message = 'Order notes cannot exceed 1000 characters.';
  end if;
  if jsonb_typeof(p_items) is distinct from 'array' then
    raise exception using errcode = '22023', message = 'Order items must be supplied as a list.';
  end if;
  if jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 50 then
    raise exception using errcode = '22023', message = 'An order must contain between 1 and 50 line items.';
  end if;

  for v_raw_item in select value from jsonb_array_elements(p_items)
  loop
    if jsonb_typeof(v_raw_item) is distinct from 'object'
       or jsonb_typeof(v_raw_item->'variant_id') is distinct from 'string'
       or jsonb_typeof(v_raw_item->'quantity') is distinct from 'number'
       or (v_raw_item->>'quantity') !~ '^[1-9][0-9]*$'
       or (v_raw_item->>'quantity')::integer > 20 then
      raise exception using errcode = '22023', message = 'Each item needs a variant ID and a quantity from 1 to 20.';
    end if;
  end loop;

  select zones.county_name, zones.fee
  into v_county_name, v_delivery_fee
  from public.delivery_zones as zones
  where lower(zones.county_name) = lower(btrim(coalesce(p_county, '')))
    and zones.is_available
  for share;

  if not found then
    raise exception using errcode = '22023', message = 'Delivery is not currently available for that county.';
  end if;

  insert into public.orders (
    customer_name, customer_phone, county_name, delivery_address, customer_notes,
    subtotal, delivery_fee, total, status
  )
  values (
    v_customer_name, v_phone, v_county_name, v_delivery_address, v_notes,
    0, v_delivery_fee, v_delivery_fee, 'pending'
  )
  returning id into v_order_id;

  for v_item in
    select parsed.variant_id, sum(parsed.quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as parsed(variant_id uuid, quantity integer)
    group by parsed.variant_id
    order by parsed.variant_id
  loop
    select variants.stock, products.id, products.name, brands.name,
           variants.size, variants.color,
           coalesce(products.discount_price, products.price)
    into v_stock, v_product_id, v_product_name, v_brand_name,
         v_size, v_colour, v_price
    from public.product_variants as variants
    join public.products as products on products.id = variants.product_id
    join public.brands as brands on brands.id = products.brand_id
    where variants.id = v_item.variant_id
      and products.is_active
    for update of variants, products;

    if not found then
      raise exception using errcode = '22023', message = 'An item is no longer available.';
    end if;
    if v_stock < v_item.quantity then
      raise exception using errcode = '22023', message = 'There is not enough stock for one of the selected sizes and colours.';
    end if;

    insert into public.order_items (
      order_id, variant_id, product_id, product_name, brand_name,
      eu_size, colour, quantity, unit_price, line_total
    )
    values (
      v_order_id, v_item.variant_id, v_product_id, v_product_name, v_brand_name,
      v_size, v_colour, v_item.quantity, v_price, v_price * v_item.quantity
    );
    v_subtotal := v_subtotal + (v_price * v_item.quantity);
  end loop;

  update public.orders
  set subtotal = v_subtotal,
      total = v_subtotal + v_delivery_fee
  where id = v_order_id;

  return v_order_id;
end;
$$;

revoke all on function public.place_order(text, text, text, text, text, jsonb) from public;
grant execute on function public.place_order(text, text, text, text, text, jsonb) to anon, authenticated;

create or replace function public.admin_update_order_status(
  p_order_id uuid,
  p_new_status text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old_status text;
  v_item record;
  v_stock integer;
begin
  if not public.is_admin() then
    raise exception using errcode = '42501', message = 'Only an authorised admin can update orders.';
  end if;
  if p_new_status not in ('confirmed', 'processing', 'shipped', 'delivered', 'cancelled') then
    raise exception using errcode = '22023', message = 'Unsupported order status.';
  end if;

  select orders.status
  into v_old_status
  from public.orders
  where orders.id = p_order_id
  for update;

  if not found then
    raise exception using errcode = 'P0002', message = 'Order not found.';
  end if;
  if v_old_status = p_new_status then
    return;
  end if;

  if p_new_status = 'confirmed' and v_old_status = 'pending' then
    for v_item in
      select items.variant_id, sum(items.quantity)::integer as quantity
      from public.order_items as items
      where items.order_id = p_order_id
      group by items.variant_id
      order by items.variant_id
    loop
      select variants.stock
      into v_stock
      from public.product_variants as variants
      where variants.id = v_item.variant_id
      for update;

      if not found or v_stock < v_item.quantity then
        raise exception using errcode = '22023', message = 'Order cannot be confirmed because a size and colour is out of stock.';
      end if;
    end loop;

    update public.product_variants as variants
    set stock = variants.stock - items.quantity
    from (
      select order_items.variant_id, sum(order_items.quantity)::integer as quantity
      from public.order_items
      where order_items.order_id = p_order_id
      group by order_items.variant_id
    ) as items
    where variants.id = items.variant_id;
  elsif p_new_status = 'processing' and v_old_status = 'confirmed' then
    null;
  elsif p_new_status = 'shipped' and v_old_status = 'processing' then
    null;
  elsif p_new_status = 'delivered' and v_old_status = 'shipped' then
    null;
  elsif p_new_status = 'cancelled' and v_old_status in ('pending', 'confirmed', 'processing') then
    if v_old_status in ('confirmed', 'processing') then
      update public.product_variants as variants
      set stock = variants.stock + items.quantity
      from (
        select order_items.variant_id, sum(order_items.quantity)::integer as quantity
        from public.order_items
        where order_items.order_id = p_order_id
        group by order_items.variant_id
      ) as items
      where variants.id = items.variant_id;
    end if;
  else
    raise exception using errcode = '22023', message = 'That order status transition is not allowed.';
  end if;

  update public.orders
  set status = p_new_status
  where id = p_order_id;
end;
$$;

revoke all on function public.admin_update_order_status(uuid, text) from public;
grant execute on function public.admin_update_order_status(uuid, text) to authenticated;

commit;
