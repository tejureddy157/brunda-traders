CREATE TABLE public.guest_order_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_token_hash text NOT NULL UNIQUE,
  full_name text NOT NULL,
  phone text NOT NULL,
  email text,
  address_line1 text NOT NULL,
  address_line2 text,
  city text NOT NULL,
  state text NOT NULL,
  pincode text NOT NULL,
  notes text,
  items jsonb NOT NULL,
  subtotal_inr numeric NOT NULL,
  shipping_inr numeric NOT NULL DEFAULT 0,
  total_inr numeric NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT guest_order_requests_tracking_hash_format CHECK (tracking_token_hash ~ '^[0-9a-f]{64}$'),
  CONSTRAINT guest_order_requests_items_array CHECK (jsonb_typeof(items) = 'array'),
  CONSTRAINT guest_order_requests_status_check CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  CONSTRAINT guest_order_requests_totals_check CHECK (subtotal_inr >= 0 AND shipping_inr >= 0 AND total_inr = subtotal_inr + shipping_inr),
  CONSTRAINT guest_order_requests_phone_length CHECK (length(trim(phone)) BETWEEN 6 AND 20)
);

CREATE INDEX guest_order_requests_created_at_idx ON public.guest_order_requests (created_at DESC);
CREATE INDEX guest_order_requests_status_idx ON public.guest_order_requests (status);

GRANT SELECT, UPDATE ON public.guest_order_requests TO authenticated;
GRANT ALL ON public.guest_order_requests TO service_role;
ALTER TABLE public.guest_order_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins view guest order requests"
  ON public.guest_order_requests FOR SELECT TO authenticated
  USING (public.is_admin(auth.uid()));
CREATE POLICY "Admins update guest order requests"
  ON public.guest_order_requests FOR UPDATE TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));