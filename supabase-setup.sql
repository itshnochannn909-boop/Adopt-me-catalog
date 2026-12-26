-- Run this in Supabase Dashboard > SQL Editor.
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name_en text not null,
  name_ar text,
  price numeric(10,2) not null check (price >= 0),
  category text,
  image_url text not null,
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

-- Everyone can view available products on the public catalog.
drop policy if exists "Public can view available products" on public.products;
create policy "Public can view available products"
on public.products for select
to anon, authenticated
using (is_available = true);

-- Signed-in admin can view every product, including hidden ones.
drop policy if exists "Admin can view all products" on public.products;
create policy "Admin can view all products"
on public.products for select
to authenticated
using (auth.uid() is not null);

-- Only authenticated users can add, edit or delete.
drop policy if exists "Admin can insert products" on public.products;
create policy "Admin can insert products"
on public.products for insert
to authenticated
with check (auth.uid() is not null);

drop policy if exists "Admin can update products" on public.products;
create policy "Admin can update products"
on public.products for update
to authenticated
using (auth.uid() is not null)
with check (auth.uid() is not null);

drop policy if exists "Admin can delete products" on public.products;
create policy "Admin can delete products"
on public.products for delete
to authenticated
using (auth.uid() is not null);

-- Create a public image bucket for product photos.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 8388608, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do nothing;

-- Public can display product photos. Only signed-in users can upload/delete.
drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'product-images');

drop policy if exists "Signed in users can upload product images" on storage.objects;
create policy "Signed in users can upload product images"
on storage.objects for insert
to authenticated
with check (bucket_id = 'product-images' and auth.uid() is not null);

drop policy if exists "Signed in users can update product images" on storage.objects;
create policy "Signed in users can update product images"
on storage.objects for update
to authenticated
using (bucket_id = 'product-images' and auth.uid() is not null)
with check (bucket_id = 'product-images' and auth.uid() is not null);

drop policy if exists "Signed in users can delete product images" on storage.objects;
create policy "Signed in users can delete product images"
on storage.objects for delete
to authenticated
using (bucket_id = 'product-images' and auth.uid() is not null);
