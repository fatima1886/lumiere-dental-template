-- LUMIÈRE Dental: treatment images (run this FIFTH)

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'treatment-images', 'treatment-images', true,
  5242880,                                   -- 5 MB per image
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

-- Anyone can VIEW an image through its public link (the bucket is public).
-- Only the owner can list, upload, replace or delete.
create policy "Owner lists treatment images"
  on storage.objects for select to authenticated
  using (bucket_id = 'treatment-images' and (select public.is_owner()));

create policy "Owner uploads treatment images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'treatment-images' and (select public.is_owner()));

create policy "Owner replaces treatment images"
  on storage.objects for update to authenticated
  using (bucket_id = 'treatment-images' and (select public.is_owner()))
  with check (bucket_id = 'treatment-images' and (select public.is_owner()));

create policy "Owner deletes treatment images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'treatment-images' and (select public.is_owner()));