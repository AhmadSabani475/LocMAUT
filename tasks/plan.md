# Implementation Plan — LocMAUT Purwakarta

## Architecture Overview
- **Frontend & Server:** Next.js 15 (App Router, TypeScript, Tailwind CSS)
- **Database & Auth:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`) with RLS per `user_id`
- **Core Domain:** Pure TypeScript MAUT engine (`src/lib/maut/`) supporting both Excel modes:
  - `raw` (`Lembar1`): direct quantitative Benefit/Cost normalization
  - `scale5` (`Skala_1-5`): 5-interval quantization (C1–C6) + qualitative rubric (C7), normalized as Benefit

## Implementation Phases
1. **Scaffold & Tooling:** Initialize Next.js 15 + Tailwind CSS + Lucide + Zod + Vitest + Supabase packages, configure fonts (`Poppins`, `Spline Sans Mono`) and LocMAUT design tokens (`#0F172A`, `#2563EB`, `#F8FAFC`).
2. **Database & Auth Foundation:** Write `supabase/schema.sql` (tables `criteria`, `alternatives`, `evaluations` + RLS policies), `.env.example`, and Supabase client/server/middleware utilities.
3. **MAUT Engine & Tests (TDD):** Implement `types.ts`, `seed-data.ts`, `engine.ts`, and `csv.ts`; verify 100% numeric parity with `spk_maut_purwakarta.xlsx` via Vitest.
4. **Auth & Workspace Shell:** Build `/login` and `/register` pages, Server Actions for auth/seed/reset/CRUD, and responsive Dashboard Shell (Deep Navy sidebar, mobile drawer, global 2-mode toggle, live weight status widget).
5. **Four Functional Views:**
   - `/` — Dashboard & Input Data (KPI cards, interactive decision matrix with inline cell editing, add/edit/delete alternative modal, reset demo).
   - `/kriteria` — Kriteria & Bobot (edit raw weights, Benefit/Cost type, live auto-normalization to `1.00`, add/delete criteria).
   - `/perhitungan` — Detail Perhitungan MAUT (Normalization heatmap table, Weighted contribution table, Interval & C7 Rubric tables for `scale5` mode, Mathematical formula cards).
   - `/hasil` — Hasil Peringkat & Ekspor (Winner banner, Ranked table, Comparison bar chart, Auto conclusion card, real UTF-8 CSV download).
6. **Verification:** Run `npm test`, `npm run lint`, and `npm run build`.
