-- Allow clinic owners to upload treatment images
CREATE POLICY "Owners can upload treatment images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'treatment-images'
  AND public.is_owner()
);

-- Allow clinic owners to delete treatment images
CREATE POLICY "Owners can delete treatment images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'treatment-images'
  AND public.is_owner()
);