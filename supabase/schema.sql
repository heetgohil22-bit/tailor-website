-- ============================================================================
-- Manoj Tailor — Ladies Tailor & Custom Boutique
-- Complete Supabase PostgreSQL Schema, RLS Policies, RPCs, Storage & Seed Data
-- ============================================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Sequence for human-friendly order codes (MT-1001, MT-1002, ...)
CREATE SEQUENCE IF NOT EXISTS public.order_code_seq START WITH 1005 INCREMENT BY 1;

-- ============================================================================
-- 1. TABLES
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL CHECK (
    category IN (
      'Blouses',
      'Salwar Suits & Anarkalis',
      'Lehengas',
      'Alterations & Pico/Fall'
    )
  ),
  starting_price integer NOT NULL CHECK (starting_price >= 0),
  turnaround_days integer NOT NULL CHECK (turnaround_days >= 1),
  description text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.lookbook (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL CHECK (
    category IN (
      'Back Neck Designs',
      'Sleeve Patterns',
      'Bridal Blouses',
      'Festive Suits'
    )
  ),
  description text NOT NULL DEFAULT '',
  image_url text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  outfit_type text NOT NULL,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text NOT NULL,
  is_approved boolean NOT NULL DEFAULT false,
  is_featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code text NOT NULL UNIQUE,
  customer_name text NOT NULL,
  phone text NOT NULL,
  service_id uuid NULL REFERENCES public.services(id) ON DELETE SET NULL,
  custom_service_note text NOT NULL DEFAULT '',
  fulfillment_mode text NOT NULL CHECK (
    fulfillment_mode IN (
      'Boutique Visit',
      'Home Pickup & Delivery 10AM-11PM'
    )
  ),
  preferred_date date NOT NULL,
  time_slot text NOT NULL,
  address text NOT NULL DEFAULT '',
  distance_km numeric NULL,
  delivery_partner text NOT NULL DEFAULT 'None' CHECK (
    delivery_partner IN ('Local Staff', 'Wefast', 'Porter', 'None')
  ),
  estimated_delivery_charge integer NOT NULL DEFAULT 0 CHECK (estimated_delivery_charge >= 0),
  reference_image_url text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Order Placed' CHECK (
    status IN (
      'Order Placed',
      'Measurement/Fabric Picked Up',
      'Cutting & Stitching',
      'Ready for Trial',
      'Out for Delivery via Wefast/Porter',
      'Completed'
    )
  ),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.customer_measurements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  phone text NOT NULL UNIQUE,
  bust text NOT NULL DEFAULT '',
  waist text NOT NULL DEFAULT '',
  hip text NOT NULL DEFAULT '',
  shoulder text NOT NULL DEFAULT '',
  sleeve_length text NOT NULL DEFAULT '',
  blouse_length text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.boutique_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  delivery_start_time text NOT NULL DEFAULT '10:00 AM',
  delivery_end_time text NOT NULL DEFAULT '11:00 PM',
  free_delivery_radius_km numeric NOT NULL DEFAULT 3,
  delivery_partners_text text NOT NULL DEFAULT 'Wefast / Porter',
  whatsapp_number text NOT NULL DEFAULT '919820687171',
  shop_address text NOT NULL DEFAULT 'Shop no. 2/I, 22A, Dashrathlal Joshi Road, Khokha Market, Vileparle West, Mumbai, Maharashtra — 400056'
);

-- Indexes for fast filtering & lookup
CREATE INDEX IF NOT EXISTS idx_services_active_category ON public.services (is_active, category);
CREATE INDEX IF NOT EXISTS idx_lookbook_category ON public.lookbook (category);
CREATE INDEX IF NOT EXISTS idx_reviews_approved_featured ON public.reviews (is_approved, is_featured, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_code ON public.orders (order_code);
CREATE INDEX IF NOT EXISTS idx_orders_phone ON public.orders (phone);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_measurements_phone ON public.customer_measurements (phone);

-- ============================================================================
-- 2. ROW LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lookbook ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.boutique_settings ENABLE ROW LEVEL SECURITY;

-- Services: Public reads active services; Admin (authenticated) has full CRUD
DROP POLICY IF EXISTS "Public can read active services" ON public.services;
CREATE POLICY "Public can read active services"
  ON public.services FOR SELECT
  USING (is_active = true OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin can manage services" ON public.services;
CREATE POLICY "Admin can manage services"
  ON public.services FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Lookbook: Public reads all lookbook items; Admin has full CRUD
DROP POLICY IF EXISTS "Public can read lookbook" ON public.lookbook;
CREATE POLICY "Public can read lookbook"
  ON public.lookbook FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admin can manage lookbook" ON public.lookbook;
CREATE POLICY "Admin can manage lookbook"
  ON public.lookbook FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Reviews: Public reads approved reviews & submits pending reviews; Admin has full CRUD
DROP POLICY IF EXISTS "Public can read approved reviews" ON public.reviews;
CREATE POLICY "Public can read approved reviews"
  ON public.reviews FOR SELECT
  USING (is_approved = true OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public can submit unapproved reviews" ON public.reviews;
CREATE POLICY "Public can submit unapproved reviews"
  ON public.reviews FOR INSERT
  WITH CHECK (is_approved = false AND is_featured = false);

DROP POLICY IF EXISTS "Admin can manage reviews" ON public.reviews;
CREATE POLICY "Admin can manage reviews"
  ON public.reviews FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Orders: Admin has full CRUD; Public creates via RPC & tracks via RPC
DROP POLICY IF EXISTS "Admin can manage orders" ON public.orders;
CREATE POLICY "Admin can manage orders"
  ON public.orders FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public can insert orders" ON public.orders;
CREATE POLICY "Public can insert orders"
  ON public.orders FOR INSERT
  WITH CHECK (status = 'Order Placed');

-- Customer Measurements: Strictly Admin only
DROP POLICY IF EXISTS "Admin can manage measurements" ON public.customer_measurements;
CREATE POLICY "Admin can manage measurements"
  ON public.customer_measurements FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Boutique Settings: Public read; Admin update/insert
DROP POLICY IF EXISTS "Public can read boutique settings" ON public.boutique_settings;
CREATE POLICY "Public can read boutique settings"
  ON public.boutique_settings FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admin can manage boutique settings" ON public.boutique_settings;
CREATE POLICY "Admin can manage boutique settings"
  ON public.boutique_settings FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- ============================================================================
-- 3. SECURE PUBLIC RPC FUNCTIONS FOR BOOKING & ORDER TRACKING
-- ============================================================================

CREATE OR REPLACE FUNCTION public.create_customer_order(
  p_customer_name text,
  p_phone text,
  p_service_id uuid DEFAULT NULL,
  p_custom_service_note text DEFAULT '',
  p_fulfillment_mode text DEFAULT 'Home Pickup & Delivery 10AM-11PM',
  p_preferred_date date DEFAULT CURRENT_DATE,
  p_time_slot text DEFAULT '11:00 AM - 12:00 PM',
  p_address text DEFAULT '',
  p_distance_km numeric DEFAULT NULL,
  p_delivery_partner text DEFAULT 'None',
  p_estimated_delivery_charge integer DEFAULT 0,
  p_reference_image_url text DEFAULT ''
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code text;
  v_order public.orders;
BEGIN
  v_code := 'MT-' || nextval('public.order_code_seq')::text;

  INSERT INTO public.orders (
    order_code,
    customer_name,
    phone,
    service_id,
    custom_service_note,
    fulfillment_mode,
    preferred_date,
    time_slot,
    address,
    distance_km,
    delivery_partner,
    estimated_delivery_charge,
    reference_image_url,
    status
  ) VALUES (
    v_code,
    trim(p_customer_name),
    trim(p_phone),
    p_service_id,
    coalesce(trim(p_custom_service_note), ''),
    p_fulfillment_mode,
    p_preferred_date,
    p_time_slot,
    coalesce(trim(p_address), ''),
    p_distance_km,
    p_delivery_partner,
    greatest(coalesce(p_estimated_delivery_charge, 0), 0),
    coalesce(p_reference_image_url, ''),
    'Order Placed'
  )
  RETURNING * INTO v_order;

  RETURN v_order;
END;
$$;

REVOKE ALL ON FUNCTION public.create_customer_order(text, text, uuid, text, text, date, text, text, numeric, text, integer, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_customer_order(text, text, uuid, text, text, date, text, text, numeric, text, integer, text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.track_customer_order(p_query text)
RETURNS TABLE (
  id uuid,
  order_code text,
  customer_name text,
  phone_masked text,
  service_id uuid,
  service_title text,
  custom_service_note text,
  fulfillment_mode text,
  preferred_date date,
  time_slot text,
  distance_km numeric,
  delivery_partner text,
  estimated_delivery_charge integer,
  status text,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean text := trim(coalesce(p_query, ''));
  v_digits text := regexp_replace(trim(coalesce(p_query, '')), '\D', '', 'g');
BEGIN
  IF length(v_clean) < 4 THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT
    o.id,
    o.order_code,
    o.customer_name,
    CASE
      WHEN length(regexp_replace(o.phone, '\D', '', 'g')) >= 4
        THEN '******' || right(regexp_replace(o.phone, '\D', '', 'g'), 4)
      ELSE o.phone
    END AS phone_masked,
    o.service_id,
    s.title AS service_title,
    o.custom_service_note,
    o.fulfillment_mode,
    o.preferred_date,
    o.time_slot,
    o.distance_km,
    o.delivery_partner,
    o.estimated_delivery_charge,
    o.status,
    o.created_at
  FROM public.orders o
  LEFT JOIN public.services s ON s.id = o.service_id
  WHERE
    upper(o.order_code) = upper(v_clean)
    OR (
      length(v_digits) >= 10
      AND right(regexp_replace(o.phone, '\D', '', 'g'), 10) = right(v_digits, 10)
    )
  ORDER BY o.created_at DESC
  LIMIT 10;
END;
$$;

REVOKE ALL ON FUNCTION public.track_customer_order(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.track_customer_order(text) TO anon, authenticated;

-- ============================================================================
-- 4. STORAGE BUCKETS & POLICIES
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('lookbook-images', 'lookbook-images', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('reference-uploads', 'reference-uploads', false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- lookbook-images: Public read; Admin-only upload/update/delete
DROP POLICY IF EXISTS "Public read lookbook-images" ON storage.objects;
CREATE POLICY "Public read lookbook-images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'lookbook-images');

DROP POLICY IF EXISTS "Admin upload lookbook-images" ON storage.objects;
CREATE POLICY "Admin upload lookbook-images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'lookbook-images' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin delete lookbook-images" ON storage.objects;
CREATE POLICY "Admin delete lookbook-images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'lookbook-images' AND auth.role() = 'authenticated');

-- reference-uploads: Public/Authenticated upload during booking; Admin read/delete
DROP POLICY IF EXISTS "Public upload reference-uploads" ON storage.objects;
CREATE POLICY "Public upload reference-uploads"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'reference-uploads');

DROP POLICY IF EXISTS "Admin read reference-uploads" ON storage.objects;
CREATE POLICY "Admin read reference-uploads"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'reference-uploads' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin delete reference-uploads" ON storage.objects;
CREATE POLICY "Admin delete reference-uploads"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'reference-uploads' AND auth.role() = 'authenticated');

-- ============================================================================
-- 5. REALISTIC SEED DATA
-- ============================================================================

INSERT INTO public.boutique_settings (
  id,
  delivery_start_time,
  delivery_end_time,
  free_delivery_radius_km,
  delivery_partners_text,
  whatsapp_number,
  shop_address
) VALUES (
  1,
  '10:00 AM',
  '11:00 PM',
  3,
  'Wefast / Porter',
  '919820687171',
  'Shop no. 2/I, 22A, Dashrathlal Joshi Road, Khokha Market, Vileparle West, Mumbai, Maharashtra — 400056'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.services (title, category, starting_price, turnaround_days, description, image_url, is_active)
SELECT * FROM (
  VALUES
    (
      'Classic & Princess-Cut Lining Blouse',
      'Blouses',
      850,
      4,
      'Custom-measured cotton or silk lining blouse with precision princess-cut darts, neat piping, and zero shoulder slippage.',
      '/images/back-neck-design.jpg',
      true
    ),
    (
      'Designer Back-Neck & Puff Sleeve Blouse',
      'Blouses',
      1450,
      5,
      'Tailored with sculpted keyhole/potli back necks, handcrafted latkans, padded cups, and bespoke elbow or puff sleeves.',
      '/images/sleeve-pattern.jpg',
      true
    ),
    (
      'Bridal Maggam & Zardozi Heavy Blouse',
      'Blouses',
      3200,
      8,
      'Intricate bridal finishing around heavy embroidery and zardozi borders with double-layer lining, boning support, and trial fitting.',
      '/images/bridal-blouse.jpg',
      true
    ),
    (
      'Custom Salwar Kameez & Churidar Set',
      'Salwar Suits & Anarkalis',
      1200,
      5,
      'Everyday or festive suit stitched to your exact silhouette with matching pants, palazzo, patiala, or churidar and dupatta finishing.',
      '/images/salwar-suit.jpg',
      true
    ),
    (
      'Floor-Length Kalidar Anarkali Suit',
      'Salwar Suits & Anarkalis',
      2400,
      7,
      'Graceful multi-kali flared Anarkali with can-can optional fullness, concealed zipper, and rich neckline detailing.',
      '/images/festive-anarkali.jpg',
      true
    ),
    (
      'Bridal & Festive Lehenga Choli',
      'Lehengas',
      3800,
      10,
      'Complete custom lehenga skirt with layered can-can, matching fitted choli blouse, and double-drape dupatta finishing.',
      '/images/bridal-lehenga.jpg',
      true
    ),
    (
      'Saree Pico, Fall & Silk Tassel (Kuchu)',
      'Alterations & Pico/Fall',
      250,
      2,
      'Matching cotton fall stitching, invisible machine pico, and neat border finishing to keep silk and organza sarees crisp.',
      '/images/salwar-suit.jpg',
      true
    ),
    (
      'Express Garment Alteration & Resizing',
      'Alterations & Pico/Fall',
      350,
      2,
      'Precision resizing, sleeve adjustments, blouse dart tightening, or lehenga waist & length alterations for ready-made outfits.',
      '/images/back-neck-design.jpg',
      true
    )
) AS v(title, category, starting_price, turnaround_days, description, image_url, is_active)
WHERE NOT EXISTS (SELECT 1 FROM public.services);

INSERT INTO public.lookbook (title, category, description, image_url)
SELECT * FROM (
  VALUES
    (
      'Sculpted Keyhole & Gold Tassel Back',
      'Back Neck Designs',
      'Deep bridal keyhole back framed with hand-rolled gold dori piping, potli buttons, and weighted pearl latkans.',
      '/images/back-neck-design.jpg'
    ),
    (
      'Temple Border Sweetheart Back',
      'Back Neck Designs',
      'Classic sweetheart back cut designed to showcase woven Kanjeevaram borders cleanly without bulk.',
      '/images/bridal-blouse.jpg'
    ),
    (
      'Paithani Zari Puff Elbow Sleeves',
      'Sleeve Patterns',
      'Structured pleated puff sleeves transitioning into a snug zari-bordered elbow cuff for effortless elegance.',
      '/images/sleeve-pattern.jpg'
    ),
    (
      'Sheer Organza Frill & Pearl Sleeves',
      'Sleeve Patterns',
      'Lightweight organza sleeves with delicate scalloped hem and tiny pearl edging for festive sarees.',
      '/images/salwar-suit.jpg'
    ),
    (
      'Royal Maroon Zardozi Bridal Blouse',
      'Bridal Blouses',
      'Padded princess-cut bridal choli with reinforced seams around dense zardozi and dabka handwork.',
      '/images/bridal-blouse.jpg'
    ),
    (
      'Velvet & Gold Lehenga Bridal Choli',
      'Bridal Blouses',
      'Custom-contoured maroon velvet choli paired with flared bridal lehenga skirt and fine lace edging.',
      '/images/bridal-lehenga.jpg'
    ),
    (
      'Dusty Rose Kalidar Festive Anarkali',
      'Festive Suits',
      '16-kali flowing Anarkali cut in soft silk blend with gold gota border and fitted churidar sleeves.',
      '/images/festive-anarkali.jpg'
    ),
    (
      'Ivory Chanderi Straight Suit Set',
      'Festive Suits',
      'Breathable mulmul-lined Chanderi kurta with pintuck yoke, straight cigarette pants, and scalloped dupatta.',
      '/images/salwar-suit.jpg'
    )
) AS v(title, category, description, image_url)
WHERE NOT EXISTS (SELECT 1 FROM public.lookbook);

INSERT INTO public.reviews (customer_name, outfit_type, rating, comment, is_approved, is_featured)
SELECT * FROM (
  VALUES
    (
      'Priya Deshmukh',
      'Bridal Maggam Blouse',
      5,
      'Got three wedding blouses stitched for my sister''s wedding in Vile Parle. The shoulder fit and cup shaping were spotless on the very first trial!',
      true,
      true
    ),
    (
      'Ananya Kulkarni',
      'Floor-Length Anarkali Suit',
      5,
      'Booked home pickup at 8:30 PM after work and received my finished Anarkali via Wefast within 6 days. Super convenient 10 AM to 11 PM timing!',
      true,
      true
    ),
    (
      'Meera Shah',
      'Kanjeevaram Saree Blouses & Fall',
      5,
      'Manoj ji understands silk fabrics so well. The back-neck potli design came out even better than the Pinterest photo I uploaded.',
      true,
      false
    ),
    (
      'Roshni Nair',
      'Lehenga Choli & Resizing',
      5,
      'Sent my heavy lehenga from Andheri via Porter for urgent blouse fitting and skirt length adjustment. Returned crisp, steamed, and ready to wear.',
      true,
      false
    ),
    (
      'Kavita Joshi',
      'Chanderi Salwar Suit',
      4,
      'Very clean finishing and comfortable mulmul lining. Took 1 extra day due to festive rush, but they kept me updated on WhatsApp.',
      true,
      false
    ),
    (
      'Sneha Patwardhan',
      'Paithani Puff Sleeve Blouse',
      5,
      'Free local pickup from Irla within 3 km made the whole process effortless. My puff sleeve Paithani blouse fits like a dream.',
      true,
      false
    ),
    (
      'Neha Agarwal',
      'Designer Back-Neck Blouse',
      4,
      'Lovely tassel detailing and neat inside overlock stitching. Definitely my go-to ladies tailor in Vile Parle West now.',
      true,
      false
    ),
    (
      'Dr. Shalini Verma',
      'Festive Suit & Pico/Fall',
      5,
      'Late evening 10 PM doorstep delivery option is a blessing for working women. Zero hassle and transparent pricing.',
      true,
      false
    )
) AS v(customer_name, outfit_type, rating, comment, is_approved, is_featured)
WHERE NOT EXISTS (SELECT 1 FROM public.reviews);

INSERT INTO public.orders (
  order_code,
  customer_name,
  phone,
  custom_service_note,
  fulfillment_mode,
  preferred_date,
  time_slot,
  address,
  distance_km,
  delivery_partner,
  estimated_delivery_charge,
  status
)
SELECT * FROM (
  VALUES
    (
      'MT-1001',
      'Priya Deshmukh',
      '9820112233',
      'Maroon silk bridal blouse with deep keyhole back and gold latkans',
      'Home Pickup & Delivery 10AM-11PM',
      CURRENT_DATE + 1,
      '07:00 PM - 08:00 PM',
      'B-402, Gulmohar Cross Rd, Vile Parle West, Mumbai',
      2.1,
      'Local Staff',
      0,
      'Cutting & Stitching'
    ),
    (
      'MT-1002',
      'Roshni Nair',
      '9819445566',
      'Lehenga blouse alteration and can-can adjustment',
      'Home Pickup & Delivery 10AM-11PM',
      CURRENT_DATE + 2,
      '09:00 PM - 10:00 PM',
      'Lokhandwala Complex, Andheri West, Mumbai',
      6.4,
      'Wefast',
      95,
      'Out for Delivery via Wefast/Porter'
    ),
    (
      'MT-1003',
      'Meera Shah',
      '9820778899',
      '2 Cotton saree blouses + pico/fall',
      'Boutique Visit',
      CURRENT_DATE,
      '12:00 PM - 01:00 PM',
      'In-boutique measurement visit',
      0,
      'None',
      0,
      'Ready for Trial'
    )
) AS v(order_code, customer_name, phone, custom_service_note, fulfillment_mode, preferred_date, time_slot, address, distance_km, delivery_partner, estimated_delivery_charge, status)
WHERE NOT EXISTS (SELECT 1 FROM public.orders);

INSERT INTO public.customer_measurements (
  customer_name,
  phone,
  bust,
  waist,
  hip,
  shoulder,
  sleeve_length,
  blouse_length,
  notes
)
SELECT * FROM (
  VALUES
    ('Priya Deshmukh', '9820112233', '36"', '30"', '39"', '14.5"', '10.5" (Elbow)', '14.5"', 'Prefers deep U/keyhole back with padded cups and side zip.'),
    ('Ananya Kulkarni', '9820334455', '34"', '28"', '37"', '14"', '16" (3/4th)', '14"', 'Likes slightly loose armhole comfort for Anarkalis.'),
    ('Meera Shah', '9820778899', '38"', '32"', '41"', '15"', '9.5"', '15"', 'Front hook classic blouse cut, 1.5 inch seam margin.')
) AS v(customer_name, phone, bust, waist, hip, shoulder, sleeve_length, blouse_length, notes)
WHERE NOT EXISTS (SELECT 1 FROM public.customer_measurements);
