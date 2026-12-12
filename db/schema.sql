-- Ration Desk: Relational Postgres schema for Supabase (Level 2 & Level 3)
-- Matches the live Supabase tables: families, stock, distributions, meta_state.

CREATE TABLE IF NOT EXISTS families (
  cnic TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  area TEXT NOT NULL,
  members INTEGER NOT NULL CHECK (members BETWEEN 1 AND 20),
  income INTEGER NOT NULL CHECK (income >= 0),
  status TEXT NOT NULL CHECK (status IN ('eligible', 'review', 'not_eligible')),
  approved_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS stock (
  item TEXT PRIMARY KEY CHECK (item IN ('flour', 'rice', 'sugar', 'oil', 'daal')),
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO stock (item, quantity) VALUES
  ('flour', 0),
  ('rice', 0),
  ('sugar', 0),
  ('oil', 0),
  ('daal', 0)
ON CONFLICT (item) DO NOTHING;

CREATE TABLE IF NOT EXISTS distributions (
  id BIGSERIAL PRIMARY KEY,
  slip_number TEXT UNIQUE NOT NULL,
  cnic TEXT NOT NULL REFERENCES families(cnic),
  dist_date DATE NOT NULL,
  package_size TEXT NOT NULL,
  package_items JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_distributions_cnic ON distributions (cnic);
CREATE INDEX IF NOT EXISTS idx_distributions_date ON distributions (dist_date);

CREATE TABLE IF NOT EXISTS meta_state (
  key TEXT PRIMARY KEY,
  last_slip_number INTEGER NOT NULL DEFAULT 0 CHECK (last_slip_number >= 0)
);

INSERT INTO meta_state (key, last_slip_number) VALUES ('ration_desk', 0)
ON CONFLICT (key) DO NOTHING;

ALTER TABLE families ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock ENABLE ROW LEVEL SECURITY;
ALTER TABLE distributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE meta_state ENABLE ROW LEVEL SECURITY;
