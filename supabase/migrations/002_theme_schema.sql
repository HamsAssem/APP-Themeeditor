-- =============================================================================
-- Theme editor: store theme configurations as JSON
-- =============================================================================

CREATE TABLE IF NOT EXISTS themes (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         TEXT NOT NULL DEFAULT 'Default Theme',
  config       JSONB NOT NULL DEFAULT '{}',
  is_published BOOLEAN NOT NULL DEFAULT false,
  is_draft     BOOLEAN NOT NULL DEFAULT true,
  published_at TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Only one published theme at a time (partial unique index)
CREATE UNIQUE INDEX IF NOT EXISTS idx_themes_one_published
  ON themes (is_published)
  WHERE is_published = true;

CREATE INDEX IF NOT EXISTS idx_themes_updated ON themes(updated_at DESC);

-- Reuse the set_updated_at trigger from migration 001
CREATE TRIGGER themes_updated_at
  BEFORE UPDATE ON themes
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- RLS
ALTER TABLE themes ENABLE ROW LEVEL SECURITY;
-- Only service role (API) can write; public cannot read themes table directly
-- (theme data is served via API route, not direct Supabase queries from browser)
