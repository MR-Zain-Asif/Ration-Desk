-- Ration Desk: Relational Postgres schema for Supabase (Level 2 & Level 3)
-- Run this script in your Supabase project's SQL Editor.

CREATE TABLE IF NOT EXISTS families (
  id BIGSERIAL PRIMARY KEY,
  cnic TEXT UNIQUE NOT NULL,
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
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0)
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
  slip TEXT UNIQUE NOT NULL,
  cnic TEXT NOT NULL REFERENCES families(cnic),
  distributed_on DATE NOT NULL,
  flour INTEGER NOT NULL CHECK (flour >= 0),
  rice INTEGER NOT NULL CHECK (rice >= 0),
  sugar INTEGER NOT NULL CHECK (sugar >= 0),
  oil INTEGER NOT NULL CHECK (oil >= 0),
  daal INTEGER NOT NULL CHECK (daal >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_distributions_cnic ON distributions (cnic);
CREATE INDEX IF NOT EXISTS idx_distributions_date ON distributions (distributed_on);

CREATE TABLE IF NOT EXISTS desk_meta (
  key TEXT PRIMARY KEY,
  last_slip_number INTEGER NOT NULL DEFAULT 0 CHECK (last_slip_number >= 0)
);

INSERT INTO desk_meta (key, last_slip_number) VALUES ('default', 0)
ON CONFLICT (key) DO NOTHING;

-- Enable Row Level Security on every exposed table so anonymous browser clients
-- cannot read or mutate raw CNICs directly; server API routes use service_role.
ALTER TABLE families ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock ENABLE ROW LEVEL SECURITY;
ALTER TABLE distributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE desk_meta ENABLE ROW LEVEL SECURITY;
