-- Business Portal schema — Jayoti automated features Phase 1
-- Run against Supabase with service_role credentials

-- Business claims: ownership verification flow
CREATE TABLE IF NOT EXISTS business_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES classifieds(id) ON DELETE CASCADE,
  claimant_email TEXT NOT NULL,
  claimant_phone TEXT,
  claimant_name TEXT NOT NULL,
  verification_method TEXT NOT NULL CHECK (verification_method IN ('email', 'phone', 'domain')),
  verification_code TEXT, -- hashed 6-digit code
  verification_sent_at TIMESTAMPTZ,
  verification_expires_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected', 'disputed', 'expired')),
  verified_at TIMESTAMPTZ,
  rejected_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_claims_business ON business_claims(business_id);
CREATE INDEX idx_claims_email ON business_claims(claimant_email);
CREATE INDEX idx_claims_status ON business_claims(status);

-- Business offers: time-limited deals/promotions with mandatory expiry
CREATE TABLE IF NOT EXISTS business_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES classifieds(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  offer_type TEXT NOT NULL DEFAULT 'discount' CHECK (offer_type IN ('discount', 'free_item', 'bundle', 'event', 'seasonal', 'other')),
  discount_value TEXT, -- e.g. "20%", "$10 off", "Free appetizer"
  conditions TEXT, -- e.g. "Min order $50", "Dine-in only"
  image_url TEXT,
  starts_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL, -- mandatory expiry
  is_active BOOLEAN DEFAULT true,
  screening_status TEXT NOT NULL DEFAULT 'approved' CHECK (screening_status IN ('approved', 'flagged', 'rejected')),
  screening_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_offers_business ON business_offers(business_id);
CREATE INDEX idx_offers_active ON business_offers(is_active, expires_at);
CREATE INDEX idx_offers_screening ON business_offers(screening_status);

-- Business leads: inquiries from users to businesses
CREATE TABLE IF NOT EXISTS business_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES classifieds(id) ON DELETE CASCADE,
  requester_name TEXT NOT NULL,
  requester_email TEXT NOT NULL,
  requester_phone TEXT,
  message TEXT NOT NULL,
  category TEXT, -- e.g. "catering", "lessons"
  event_date DATE,
  guest_count INTEGER,
  budget_range TEXT,
  language_preference TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'responded', 'expired')),
  response TEXT,
  responded_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ DEFAULT (now() + interval '14 days'),
  spam_score REAL DEFAULT 0,
  is_spam BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_leads_business ON business_leads(business_id);
CREATE INDEX idx_leads_status ON business_leads(status);
CREATE INDEX idx_leads_spam ON business_leads(is_spam);

-- Business exceptions: disputed claims, flagged edits for human review
CREATE TABLE IF NOT EXISTS business_exceptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID REFERENCES classifieds(id) ON DELETE SET NULL,
  claim_id UUID REFERENCES business_claims(id) ON DELETE SET NULL,
  exception_type TEXT NOT NULL CHECK (exception_type IN ('disputed_claim', 'flagged_edit', 'flagged_offer', 'flagged_lead', 'abuse_report')),
  description TEXT NOT NULL,
  evidence JSONB,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
  resolution TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_exceptions_status ON business_exceptions(status);
CREATE INDEX idx_exceptions_business ON business_exceptions(business_id);

-- Pinboard: user saved businesses for comparison
CREATE TABLE IF NOT EXISTS pinboard_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL, -- anonymous session/localStorage ID
  business_id UUID NOT NULL REFERENCES classifieds(id) ON DELETE CASCADE,
  category TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(session_id, business_id)
);

CREATE INDEX idx_pinboard_session ON pinboard_items(session_id);

-- Add portal columns to classifieds (owner info)
ALTER TABLE classifieds ADD COLUMN IF NOT EXISTS claimed_by UUID REFERENCES business_claims(id);
ALTER TABLE classifieds ADD COLUMN IF NOT EXISTS owner_confirmed_at TIMESTAMPTZ;
ALTER TABLE classifieds ADD COLUMN IF NOT EXISTS photo_gallery TEXT[]; -- array of image URLs
ALTER TABLE classifieds ADD COLUMN IF NOT EXISTS price_hint TEXT; -- e.g. "$$ - Moderate"
ALTER TABLE classifieds ADD COLUMN IF NOT EXISTS service_area TEXT; -- e.g. "Bay Area, South Bay"

-- RLS policies
ALTER TABLE business_claims ENABLE ROW LEVEL SECURITY;
CREATE POLICY "claims_service_only" ON business_claims FOR ALL TO service_role USING (true);

ALTER TABLE business_offers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "offers_service_only" ON business_offers FOR ALL TO service_role USING (true);
CREATE POLICY "offers_public_read" ON business_offers FOR SELECT USING (is_active AND screening_status = 'approved' AND expires_at > now());

ALTER TABLE business_leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "leads_service_only" ON business_leads FOR ALL TO service_role USING (true);

ALTER TABLE business_exceptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "exceptions_service_only" ON business_exceptions FOR ALL TO service_role USING (true);

ALTER TABLE pinboard_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pinboard_service_only" ON pinboard_items FOR ALL TO service_role USING (true);
