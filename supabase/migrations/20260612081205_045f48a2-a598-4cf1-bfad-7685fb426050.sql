-- Harden orders: prevent NULL user_id inserts and disallow guest orders explicitly
ALTER TABLE public.orders ALTER COLUMN user_id SET NOT NULL;

-- Tighten orders INSERT policy to explicitly reject NULL user_id
DROP POLICY IF EXISTS "Users create own orders" ON public.orders;
CREATE POLICY "Users create own orders" ON public.orders
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = user_id);

DROP POLICY IF EXISTS "Users view own orders" ON public.orders;
CREATE POLICY "Users view own orders" ON public.orders
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- Tighten order_items policies to authenticated only
DROP POLICY IF EXISTS "Users insert own order items" ON public.order_items;
CREATE POLICY "Users insert own order items" ON public.order_items
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_items.order_id AND o.user_id = auth.uid()));

DROP POLICY IF EXISTS "Users view own order items" ON public.order_items;
CREATE POLICY "Users view own order items" ON public.order_items
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_items.order_id AND o.user_id = auth.uid()));

-- Leads: explicit deny-read documentation via comment; admin-only via service role
COMMENT ON TABLE public.leads IS 'Lead submissions. Public can INSERT validated leads. Reads are admin-only via service role (no SELECT policy = deny-all for anon/authenticated).';
