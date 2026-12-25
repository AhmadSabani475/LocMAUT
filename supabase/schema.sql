-- ============================================================================
-- LocMAUT Purwakarta — Skema Database Supabase (PostgreSQL + RLS)
-- Jalankan seluruh script ini di SQL Editor Dashboard Supabase Anda.
-- ============================================================================

-- 1. Tabel Kriteria (C1..C7, dapat disesuaikan per pengguna)
CREATE TABLE IF NOT EXISTS public.criteria (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code text NOT NULL,
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('Benefit', 'Cost')),
  unit text NOT NULL,
  raw_weight numeric NOT NULL CHECK (raw_weight > 0),
  is_qualitative boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, code)
);

-- 2. Tabel Alternatif Lokasi (A1..A5, dapat ditambah/ubah/hapus per pengguna)
CREATE TABLE IF NOT EXISTS public.alternatives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code text NOT NULL,
  name text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, code)
);

-- 3. Tabel Evaluasi Matriks Keputusan (nilai tiap alternatif pada tiap kriteria)
CREATE TABLE IF NOT EXISTS public.evaluations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  alternative_id uuid NOT NULL REFERENCES public.alternatives(id) ON DELETE CASCADE,
  criterion_id uuid NOT NULL REFERENCES public.criteria(id) ON DELETE CASCADE,
  value numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (alternative_id, criterion_id)
);

-- Index untuk performa query per pengguna
CREATE INDEX IF NOT EXISTS idx_criteria_user ON public.criteria(user_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_alternatives_user ON public.alternatives(user_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_evaluations_user ON public.evaluations(user_id);

-- ============================================================================
-- Row Level Security (RLS) — Setiap user hanya dapat mengakses datanya sendiri
-- ============================================================================
ALTER TABLE public.criteria ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alternatives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;

-- Policies: criteria
DROP POLICY IF EXISTS "Users can select own criteria" ON public.criteria;
CREATE POLICY "Users can select own criteria" ON public.criteria
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own criteria" ON public.criteria;
CREATE POLICY "Users can insert own criteria" ON public.criteria
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own criteria" ON public.criteria;
CREATE POLICY "Users can update own criteria" ON public.criteria
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own criteria" ON public.criteria;
CREATE POLICY "Users can delete own criteria" ON public.criteria
  FOR DELETE USING (auth.uid() = user_id);

-- Policies: alternatives
DROP POLICY IF EXISTS "Users can select own alternatives" ON public.alternatives;
CREATE POLICY "Users can select own alternatives" ON public.alternatives
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own alternatives" ON public.alternatives;
CREATE POLICY "Users can insert own alternatives" ON public.alternatives
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own alternatives" ON public.alternatives;
CREATE POLICY "Users can update own alternatives" ON public.alternatives
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own alternatives" ON public.alternatives;
CREATE POLICY "Users can delete own alternatives" ON public.alternatives
  FOR DELETE USING (auth.uid() = user_id);

-- Policies: evaluations
DROP POLICY IF EXISTS "Users can select own evaluations" ON public.evaluations;
CREATE POLICY "Users can select own evaluations" ON public.evaluations
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own evaluations" ON public.evaluations;
CREATE POLICY "Users can insert own evaluations" ON public.evaluations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own evaluations" ON public.evaluations;
CREATE POLICY "Users can update own evaluations" ON public.evaluations
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own evaluations" ON public.evaluations;
CREATE POLICY "Users can delete own evaluations" ON public.evaluations
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================================================
-- Table Grants — Pastikan role authenticated punya izin akses tabel (RLS tetap berlaku)
-- ============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.criteria TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.alternatives TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.evaluations TO authenticated;
