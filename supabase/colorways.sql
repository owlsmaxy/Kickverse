begin;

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

create unique index if not exists product_colorways_product_color_key
  on public.product_colorways (product_id, lower(color));

alter table public.product_colorways enable row level security;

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

grant select on public.product_colorways to anon, authenticated;
grant insert, update, delete on public.product_colorways to authenticated;

commit;
