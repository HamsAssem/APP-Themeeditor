-- =============================================================================
-- Migration 003: Adapt existing schema + create all missing tables
-- Safe to run multiple times (all IF NOT EXISTS / DO $$ blocks)
-- Run this in Supabase Dashboard → SQL Editor
-- =============================================================================

-- 1. Ensure uuid extension is enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- 2. PATCH existing `products` table — add columns our app code expects
-- =============================================================================
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS title        TEXT,
  ADD COLUMN IF NOT EXISTS body_html    TEXT,
  ADD COLUMN IF NOT EXISTS handle       TEXT;

-- Populate title / body_html from existing columns
UPDATE products SET
  title     = COALESCE(title,     name),
  body_html = COALESCE(body_html, description)
WHERE title IS NULL OR body_html IS NULL;

-- Keep title in sync with name going forward
CREATE OR REPLACE FUNCTION sync_product_title()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.title IS NULL THEN NEW.title := NEW.name; END IF;
  IF NEW.body_html IS NULL THEN NEW.body_html := NEW.description; END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'products_sync_title') THEN
    CREATE TRIGGER products_sync_title
      BEFORE INSERT OR UPDATE ON products
      FOR EACH ROW EXECUTE FUNCTION sync_product_title();
  END IF;
END $$;

-- =============================================================================
-- 3. PATCH existing `product_variants` table
-- =============================================================================
ALTER TABLE product_variants
  ADD COLUMN IF NOT EXISTS shopify_inventory_item_id BIGINT,
  ADD COLUMN IF NOT EXISTS compare_at_price           DECIMAL(12,2);

-- Populate shopify_inventory_item_id from existing inventory_item_id (TEXT → BIGINT)
UPDATE product_variants
SET shopify_inventory_item_id = inventory_item_id::BIGINT
WHERE shopify_inventory_item_id IS NULL
  AND inventory_item_id IS NOT NULL
  AND inventory_item_id ~ '^[0-9]+$';

-- =============================================================================
-- 4. CREATE admin_users
-- =============================================================================
CREATE TABLE IF NOT EXISTS admin_users (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email            TEXT NOT NULL UNIQUE,
  supabase_user_id UUID,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_admin_users_email ON admin_users(email);

-- =============================================================================
-- 5. CREATE inventory_levels
--    (separate from legacy `inventory` table; our sync writes here)
-- =============================================================================
CREATE TABLE IF NOT EXISTS inventory_levels (
  id                         UUID    PRIMARY KEY DEFAULT uuid_generate_v4(),
  variant_id                 UUID    NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  shopify_location_id        BIGINT  NOT NULL,
  shopify_inventory_item_id  BIGINT  NOT NULL,
  on_hand                    INTEGER NOT NULL DEFAULT 0,
  updated_at                 TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(variant_id, shopify_location_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_inventory_levels_variant_location
  ON inventory_levels(variant_id, shopify_location_id);
CREATE INDEX IF NOT EXISTS idx_inventory_levels_variant_id ON inventory_levels(variant_id);

-- Seed inventory_levels from existing `inventory` table where possible
INSERT INTO inventory_levels (variant_id, shopify_location_id, shopify_inventory_item_id, on_hand)
SELECT
  i.variant_id,
  COALESCE(i.shopify_location_id, 0)::BIGINT,
  COALESCE(pv.shopify_inventory_item_id, 0),
  COALESCE(i.quantity, 0)
FROM inventory i
JOIN product_variants pv ON pv.id = i.variant_id
WHERE i.variant_id IS NOT NULL
ON CONFLICT (variant_id, shopify_location_id) DO NOTHING;

-- =============================================================================
-- 6. CREATE reservations
-- =============================================================================
CREATE TABLE IF NOT EXISTS reservations (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  variant_id UUID    NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  order_id   UUID,   -- FK added after orders table is created (see below)
  quantity   INTEGER NOT NULL CHECK (quantity > 0),
  status     TEXT    NOT NULL DEFAULT 'active'
               CHECK (status IN ('active','committed','expired','released')),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reservations_variant_status ON reservations(variant_id, status);
CREATE INDEX IF NOT EXISTS idx_reservations_order_id       ON reservations(order_id);
CREATE INDEX IF NOT EXISTS idx_reservations_expires_at
  ON reservations(expires_at) WHERE status = 'active';

-- =============================================================================
-- 7. CREATE orders  (our app uses plural "orders"; "order" is the old table)
-- =============================================================================
CREATE TABLE IF NOT EXISTS orders (
  id                              UUID    PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number                    TEXT    NOT NULL UNIQUE,
  status                          TEXT    NOT NULL DEFAULT 'pending_payment'
    CHECK (status IN ('pending_payment','paid','cod_confirmed','cancelled','refunded')),
  payment_method                  TEXT    NOT NULL CHECK (payment_method IN ('paymob','cod')),
  paymob_transaction_id           TEXT,
  paymob_hmac_verified            BOOLEAN DEFAULT FALSE,
  total                           DECIMAL(12,2) NOT NULL,
  currency                        TEXT    NOT NULL DEFAULT 'EGP',
  customer_email                  TEXT,
  customer_phone                  TEXT,
  customer_name                   TEXT,
  shipping_address                JSONB,
  reservations_committed_at       TIMESTAMPTZ,
  shopify_inventory_decremented_at TIMESTAMPTZ,
  created_at                      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_order_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_status     ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_paymob_txn
  ON orders(paymob_transaction_id) WHERE paymob_transaction_id IS NOT NULL;

-- =============================================================================
-- 8. CREATE order_items
-- =============================================================================
CREATE TABLE IF NOT EXISTS order_items (
  id         UUID    PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id   UUID    NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  variant_id UUID    NOT NULL REFERENCES product_variants(id) ON DELETE RESTRICT,
  quantity   INTEGER NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(12,2) NOT NULL,
  title      TEXT,
  sku        TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id   ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_variant_id ON order_items(variant_id);

-- =============================================================================
-- 9. CREATE webhook_events
-- =============================================================================
CREATE TABLE IF NOT EXISTS webhook_events (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source       TEXT NOT NULL CHECK (source IN ('shopify','paymob')),
  topic        TEXT,
  external_id  TEXT,
  payload_hash TEXT,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(source, topic, external_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_webhook_events_dedupe
  ON webhook_events(source, topic, external_id);
CREATE INDEX IF NOT EXISTS idx_webhook_events_processed ON webhook_events(processed_at);

-- =============================================================================
-- 10. CREATE themes  (for the Theme Editor)
-- =============================================================================
CREATE TABLE IF NOT EXISTS themes (
  id           UUID    PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         TEXT    NOT NULL DEFAULT 'Default Theme',
  config       JSONB   NOT NULL DEFAULT '{}',
  is_published BOOLEAN NOT NULL DEFAULT false,
  is_draft     BOOLEAN NOT NULL DEFAULT true,
  published_at TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_themes_updated ON themes(updated_at DESC);

-- =============================================================================
-- 11. Order number sequence + helper function
-- =============================================================================
CREATE SEQUENCE IF NOT EXISTS order_number_seq START 1000;

CREATE OR REPLACE FUNCTION next_order_number() RETURNS INTEGER AS $$
  SELECT nextval('order_number_seq')::INTEGER;
$$ LANGUAGE sql;

-- =============================================================================
-- 12. set_updated_at trigger function + attach to all relevant tables
-- =============================================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'orders_updated_at') THEN
    CREATE TRIGGER orders_updated_at
      BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'reservations_updated_at') THEN
    CREATE TRIGGER reservations_updated_at
      BEFORE UPDATE ON reservations FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'themes_updated_at') THEN
    CREATE TRIGGER themes_updated_at
      BEFORE UPDATE ON themes FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  END IF;
END $$;

-- =============================================================================
-- 13. RLS
-- =============================================================================
ALTER TABLE admin_users      ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservations      ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders            ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items       ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhook_events    ENABLE ROW LEVEL SECURITY;
ALTER TABLE themes            ENABLE ROW LEVEL SECURITY;

-- Public can read inventory levels (for storefront)
CREATE POLICY IF NOT EXISTS "Public read inventory_levels"
  ON inventory_levels FOR SELECT USING (true);

-- Public can read orders by id (for order confirmation pages)
CREATE POLICY IF NOT EXISTS "Public read orders"
  ON orders FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Public read order_items"
  ON order_items FOR SELECT USING (true);

-- Admin users policy
CREATE POLICY IF NOT EXISTS "Service role full access admin_users"
  ON admin_users FOR ALL USING (true);

-- Themes: readable by all (needed for storefront rendering)
CREATE POLICY IF NOT EXISTS "Public read themes"
  ON themes FOR SELECT USING (true);

-- =============================================================================
-- 14. Enable Realtime for orders (admin dashboard live updates)
-- =============================================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'orders'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE orders;
  END IF;
END $$;
