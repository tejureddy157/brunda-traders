
-- 1) Wholesale pricing → separate admin-only table
CREATE TABLE IF NOT EXISTS public.product_wholesale (
  product_id uuid PRIMARY KEY REFERENCES public.products(id) ON DELETE CASCADE,
  wholesale_price_inr numeric,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_wholesale TO authenticated;
GRANT ALL ON public.product_wholesale TO service_role;

ALTER TABLE public.product_wholesale ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins view wholesale" ON public.product_wholesale
  FOR SELECT USING (public.is_admin(auth.uid()));
CREATE POLICY "Admins insert wholesale" ON public.product_wholesale
  FOR INSERT WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admins update wholesale" ON public.product_wholesale
  FOR UPDATE USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admins delete wholesale" ON public.product_wholesale
  FOR DELETE USING (public.is_admin(auth.uid()));

-- Migrate existing data
INSERT INTO public.product_wholesale (product_id, wholesale_price_inr)
SELECT id, wholesale_price_inr FROM public.products WHERE wholesale_price_inr IS NOT NULL
ON CONFLICT (product_id) DO NOTHING;

-- Drop wholesale column from public products table
ALTER TABLE public.products DROP COLUMN IF EXISTS wholesale_price_inr;

-- 2) Restrict notifications INSERT to admins only
DROP POLICY IF EXISTS "Anyone create order notifications" ON public.notifications;
CREATE POLICY "Admins create notifications" ON public.notifications
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin(auth.uid()));
