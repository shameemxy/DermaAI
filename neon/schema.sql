-- DermaAI schema for Neon Postgres.
-- Accounts live in neon_auth."user", which Managed Better Auth creates and owns.
-- Safe to run more than once. Uploaded label photos are never stored.

BEGIN;

CREATE TABLE IF NOT EXISTS public.users_profiles (
  user_id        UUID PRIMARY KEY REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  name           TEXT NOT NULL,
  skin_type      TEXT NOT NULL CHECK (skin_type IN ('Oily', 'Dry', 'Combo', 'Normal', 'Sensitive')),
  skin_shade     TEXT NOT NULL CHECK (skin_shade IN ('Fair', 'Medium', 'Olive', 'Deep')),
  skin_goals     TEXT[] NOT NULL DEFAULT '{}',
  barrier_health TEXT NOT NULL CHECK (barrier_health IN ('Resilient', 'Normal', 'Compromised')),
  climate        TEXT NOT NULL CHECK (climate IN ('Hot & Humid', 'Cold & Dry', 'Moderate', 'Polluted')),
  allergies      TEXT[] NOT NULL DEFAULT '{}',
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.scans (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id              UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  product_name         TEXT NOT NULL,
  compatibility_status TEXT NOT NULL CHECK (compatibility_status IN ('Compatible', 'Not Compatible')),
  reasoning            TEXT NOT NULL,
  -- [{ "name": "Glycerin", "category": "Humectant" }, ...]
  ingredients          JSONB NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(ingredients) = 'array'),
  scanned_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_scans_user_id_scanned_at ON public.scans (user_id, scanned_at DESC);

-- One row per user per UTC day. scan_count is the visible daily allowance;
-- attempt_count also includes scans given back after a provider outage.
CREATE TABLE IF NOT EXISTS public.scan_usage (
  user_id       UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  usage_date    DATE NOT NULL,
  scan_count    INTEGER NOT NULL DEFAULT 0 CHECK (scan_count >= 0),
  attempt_count INTEGER NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
  PRIMARY KEY (user_id, usage_date)
);

-- The app reads and writes from the server as the table owner and filters every
-- query by the signed-in user. RLS without policies denies every other role, so
-- these tables stay closed if the Data API is ever switched on.
ALTER TABLE public.users_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scan_usage ENABLE ROW LEVEL SECURITY;

COMMIT;
