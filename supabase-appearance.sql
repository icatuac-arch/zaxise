-- Jayoti — Theme / Appearance management
-- Run this in Supabase SQL Editor

-- Active theme configuration (single row)
CREATE TABLE IF NOT EXISTS site_appearance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  active_theme TEXT NOT NULL DEFAULT 'luminous-blue'
    CHECK (active_theme IN ('luminous-blue', 'cherry-burgundy', 'ocean-blue')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by TEXT NOT NULL DEFAULT 'system'
);

-- Seed with default theme
INSERT INTO site_appearance (active_theme, updated_by)
VALUES ('luminous-blue', 'system')
ON CONFLICT DO NOTHING;

-- Theme change audit log
CREATE TABLE IF NOT EXISTS appearance_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  old_theme TEXT NOT NULL,
  new_theme TEXT NOT NULL,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  changed_by TEXT NOT NULL DEFAULT 'system'
);

-- Index for history queries
CREATE INDEX IF NOT EXISTS idx_appearance_history_changed_at
  ON appearance_history (changed_at DESC);

-- RLS: allow anon read on site_appearance, service role for writes
ALTER TABLE site_appearance ENABLE ROW LEVEL SECURITY;
ALTER TABLE appearance_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read site_appearance"
  ON site_appearance FOR SELECT
  USING (true);

CREATE POLICY "Service role write site_appearance"
  ON site_appearance FOR ALL
  USING (auth.role() = 'service_role');

CREATE POLICY "Service role read appearance_history"
  ON appearance_history FOR SELECT
  USING (auth.role() = 'service_role');

CREATE POLICY "Service role write appearance_history"
  ON appearance_history FOR ALL
  USING (auth.role() = 'service_role');
