# Task List — LocMAUT Purwakarta

- [x] **Task 1: Project Scaffold & Styling Tokens**
  - Acceptance: Next.js 15 + TypeScript + Tailwind + Vitest + Supabase dependencies installed; `globals.css` & `layout.tsx` configured with Poppins, Spline Sans Mono, and LocMAUT color tokens.
  - Verify: `npm run lint` passed (0 errors).

- [x] **Task 2: Supabase Schema, RLS & Client Utilities**
  - Acceptance: `supabase/schema.sql` defines `criteria`, `alternatives`, `evaluations` with RLS; `.env.example` and `src/lib/supabase/{client,server,middleware}.ts` + `src/middleware.ts` implemented.
  - Verify: TypeScript & Next.js build passed.

- [x] **Task 3: MAUT Calculation Engine (Raw & Skala 1–5) + Unit Tests**
  - Acceptance: `src/lib/maut/{types,seed-data,engine,csv}.ts` matches `spk_maut_purwakarta.xlsx` (`Lembar1` A5=`0.7081`, `Skala_1-5` A5=`0.8000`) and passes edge-case tests.
  - Verify: `npm test` passed (5/5 tests).

- [x] **Task 4: Auth Pages, Server Actions & Dashboard Shell**
  - Acceptance: `/login` and `/register` work with Supabase Auth; Server Actions handle auto-seed, reset demo, criteria updates, and alternative CRUD; Dashboard Shell includes responsive Deep Navy sidebar, Weight Status widget, and global Mode Toggle (`raw` vs `scale5`).
  - Verify: `npm run build` passed.

- [x] **Task 5: Four Functional SPK Pages**
  - Acceptance: `/`, `/kriteria`, `/perhitungan`, and `/hasil` render live Supabase data, react to Mode Toggle, support inline/modal edits, and export valid CSV.
  - Verify: `npm run lint` & `npm run build` passed cleanly.

- [x] **Task 6: Final Verification & Setup Guide**
  - Acceptance: `npm test`, `npm run lint`, and `npm run build` all pass; `README.md` includes Supabase setup instructions.
  - Verify: All commands exited 0.
