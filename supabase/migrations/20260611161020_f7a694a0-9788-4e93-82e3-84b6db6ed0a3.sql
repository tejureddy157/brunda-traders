
-- PROFILES
CREATE TABLE public.profiles (
  id UUID NOT NULL PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own profile" ON public.profiles FOR ALL USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- PRODUCTS
CREATE TABLE public.products (
  id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  weight_kg NUMERIC NOT NULL,
  price_inr NUMERIC NOT NULL,
  in_stock BOOLEAN NOT NULL DEFAULT true,
  featured BOOLEAN NOT NULL DEFAULT false,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.products TO anon, authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Products are public" ON public.products FOR SELECT USING (true);

-- ORDERS
CREATE TABLE public.orders (
  id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT NOT NULL,
  notes TEXT,
  subtotal_inr NUMERIC NOT NULL,
  shipping_inr NUMERIC NOT NULL DEFAULT 0,
  total_inr NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  payment_method TEXT NOT NULL DEFAULT 'cod',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own orders" ON public.orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create own orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ORDER ITEMS
CREATE TABLE public.order_items (
  id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders ON DELETE CASCADE,
  product_id UUID REFERENCES public.products,
  product_name TEXT NOT NULL,
  weight_kg NUMERIC NOT NULL,
  quantity INT NOT NULL,
  unit_price_inr NUMERIC NOT NULL,
  line_total_inr NUMERIC NOT NULL
);
GRANT SELECT, INSERT ON public.order_items TO authenticated;
GRANT ALL ON public.order_items TO service_role;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own order items" ON public.order_items FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid()));
CREATE POLICY "Users insert own order items" ON public.order_items FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid()));

-- LEADS (wholesale + contact inquiries) - anyone can submit
CREATE TABLE public.leads (
  id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  business_type TEXT,
  requirement TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'contact',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT INSERT ON public.leads TO anon, authenticated;
GRANT ALL ON public.leads TO service_role;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit leads" ON public.leads FOR INSERT WITH CHECK (true);

-- Seed products
INSERT INTO public.products (slug, name, category, description, image_url, weight_kg, price_inr, featured, sort_order) VALUES
('sona-masuri-25kg', 'Premium Sona Masuri Rice', 'Sona Masuri', 'Aromatic medium-grain rice loved across South India. Light, soft, perfect for daily meals. Directly milled in our facility.', '/src/assets/product-sona-masuri.jpg', 25, 1650, true, 1),
('basmati-25kg', 'Aged Basmati Long Grain Rice', 'Basmati', 'Premium aged long-grain basmati with extra-long fluffy grains. Ideal for biryani and pulao.', '/src/assets/product-basmati.jpg', 25, 2950, true, 2),
('steam-25kg', 'Steam Rice (Parboiled)', 'Steam Rice', 'Traditional parboiled steam rice with high nutrition retention. A South Indian household staple.', '/src/assets/product-steam.jpg', 25, 1490, true, 3),
('raw-25kg', 'Raw Rice (Unboiled)', 'Raw Rice', 'Pure unboiled raw rice — clean, polished, and packed straight from our mill.', '/src/assets/product-raw.jpg', 25, 1450, false, 4),
('idli-25kg', 'Idli Rice', 'Sona Masuri', 'Specially selected short-grain rice for soft, fluffy idlis and crispy dosas.', '/src/assets/product-idli.jpg', 25, 1550, true, 5),
('broken-25kg', 'Broken Rice', 'Broken Rice', 'Economical broken rice — perfect for everyday cooking, kanji, and feed-grade use.', '/src/assets/product-broken.jpg', 25, 1190, false, 6),
('sona-masuri-10kg', 'Sona Masuri Rice (10 kg)', 'Sona Masuri', 'Family pack of our premium Sona Masuri.', '/src/assets/product-sona-masuri.jpg', 10, 690, false, 7),
('basmati-5kg', 'Basmati Rice (5 kg)', 'Basmati', 'Convenient retail pack of aged basmati.', '/src/assets/product-basmati.jpg', 5, 650, false, 8);
