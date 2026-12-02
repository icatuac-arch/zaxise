-- Indian Classifieds schema
-- Run against Supabase with service_role credentials

CREATE TABLE IF NOT EXISTS classifieds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stable_key TEXT UNIQUE NOT NULL, -- metro|normalized_name|city for dedup
  metro TEXT NOT NULL,
  category TEXT NOT NULL,
  subcategory TEXT,
  business_name TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  zip_code TEXT,
  address TEXT,
  phone TEXT,
  email TEXT,
  website TEXT,
  description TEXT,
  services_offered TEXT[],
  languages_spoken TEXT[],
  hours TEXT,
  price_range TEXT,
  logo_url TEXT,
  image_url TEXT,
  tags TEXT[],
  source TEXT,
  source_url TEXT,
  is_chain BOOLEAN DEFAULT false,
  chain_key TEXT,
  verified BOOLEAN DEFAULT false,
  first_seen_at DATE NOT NULL DEFAULT CURRENT_DATE,
  last_verified_at TIMESTAMPTZ DEFAULT now(),
  retired_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_classifieds_metro ON classifieds (metro);
CREATE INDEX idx_classifieds_category ON classifieds (category);
CREATE INDEX idx_classifieds_metro_cat ON classifieds (metro, category);
CREATE INDEX idx_classifieds_stable_key ON classifieds (stable_key);
ALTER TABLE classifieds ENABLE ROW LEVEL SECURITY;
CREATE POLICY "classifieds_service_only" ON classifieds FOR ALL TO service_role USING (true);
CREATE POLICY "classifieds_public_read" ON classifieds FOR SELECT USING (retired_at IS NULL);
