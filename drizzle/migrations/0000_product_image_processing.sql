ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS original_image_url text,
  ADD COLUMN IF NOT EXISTS image_processing_status text NOT NULL DEFAULT 'approved',
  ADD COLUMN IF NOT EXISTS image_processing_error text,
  ADD COLUMN IF NOT EXISTS image_last_processed_at timestamptz;
DROP POLICY IF EXISTS "Products are public" ON public.products;
CREATE POLICY "Active products are public" ON public.products FOR SELECT USING (status = 'active');
CREATE POLICY "Admins view all products" ON public.products FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));