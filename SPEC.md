# Spec: LocMAUT Purwakarta (SPK Lokasi Cabang UMKM)

## Objective

Membangun aplikasi web **LocMAUT Purwakarta** — Sistem Pendukung Keputusan (SPK) pemilihan lokasi cabang UMKM di Kabupaten Purwakarta menggunakan metode **MAUT** (*Multi-Attribute Utility Theory*) untuk keperluan tugas kuliah.

Aplikasi ini menggabungkan:
1. **Autentikasi mandiri (Login & Register)** berbasis Supabase Auth agar setiap pengguna (mahasiswa/dosen/penguji) memiliki ruang kerja data yang terisolasi dan otomatis terisi (*auto-seed*) dengan data studi kasus dari `spk_maut_purwakarta.xlsx`.
2. **Dua mode perhitungan MAUT** yang dapat diganti secara instan melalui toggle global dan 100% cocok dengan `spk_maut_purwakarta.xlsx`:
   - **Mode Nilai Asli (`raw` — `Lembar1`):** Normalisasi langsung nilai kuantitatif (Benefit/Cost) → Peringkat #1 `Kawasan Jl. Raya Sadang (Ciwareng)` dengan `V(x) = 0.7081`.
   - **Mode Skor 1–5 (`scale5` — `Skala_1-5`):** Konversi otomatis C1–C6 ke skor 1–5 berbasis 5 kelas interval sama lebar (+ rubrik lapangan C7), lalu normalisasi semua kriteria sebagai Benefit → Peringkat #1 `Kawasan Jl. Raya Sadang (Ciwareng)` dengan `V(x) = 0.8000`.
3. **Empat menu utama fungsional** (Dashboard & Input Data, Kriteria & Bobot C1–C7, Detail Perhitungan MAUT, Hasil Peringkat & Ekspor) dengan tampilan modern yang terinspirasi dari desain Stitch (*Deep Navy* `#0F172A` + *Cobalt Blue* `#2563EB`, font *Poppins* & *Spline Sans Mono*) namun ditingkatkan dari sisi ergonomi, responsivitas, dan interaktivitas.

## Tech Stack

- **Framework:** Next.js 15 (App Router, TypeScript, React 19)
- **Styling:** Tailwind CSS v4 + design tokens LocMAUT (`#0F172A`, `#2563EB`, `#F8FAFC`, `#FFFFFF`, Poppins, Spline Sans Mono)
- **Icons & Charts:** `lucide-react` untuk ikon UI; grafik horizontal & perbandingan berbasis komponen SVG/CSS bersih (atau Recharts bila diperlukan)
- **Database & Auth:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`) — PostgreSQL + Row Level Security (RLS) + Email/Password Auth
- **Validation:** `zod` untuk validasi input form & Server Actions
- **Testing:** `vitest` untuk unit test engine perhitungan MAUT (verifikasi presisi 100% terhadap Excel)

## Commands

```powershell
# Development server
npm run dev

# Production build & type-check
npm run build

# Linting
npm run lint

# Unit tests (MAUT engine parity with spk_maut_purwakarta.xlsx)
npm test
```

## Project Structure

```text
d:\spk-mau-apk\
├── docs\
│   └── intent\locmaut-purwakarta.md   # Statement of Intent terkonfirmasi
├── supabase\
│   └── schema.sql                     # Skema tabel PostgreSQL + RLS policies
├── src\
│   ├── app\
│   │   ├── (auth)\
│   │   │   ├── login\page.tsx         # Halaman Login
│   │   │   └── register\page.tsx      # Halaman Daftar (Self-Register)
│   │   ├── (dashboard)\
│   │   │   ├── layout.tsx             # Shell sidebar Deep Navy + topbar + toggle mode
│   │   │   ├── page.tsx               # Menu 1: Dashboard & Input Data (Matriks Keputusan)
│   │   │   ├── kriteria\page.tsx      # Menu 2: Kriteria & Bobot (C1–C7)
│   │   │   ├── perhitungan\page.tsx   # Menu 3: Detail Perhitungan MAUT (Raw & Skala 1–5)
│   │   │   └── hasil\page.tsx         # Menu 4: Hasil Peringkat, Grafik, Kesimpulan & CSV
│   │   ├── actions\                   # Next.js Server Actions (auth, criteria, alternatives, seed/reset)
│   │   ├── layout.tsx                 # Root layout (Poppins & Spline Sans Mono via next/font)
│   │   └── globals.css                # Tailwind + token warna LocMAUT
│   ├── components\
│   │   ├── layout\                    # Sidebar, MobileNav, ModeToggle, WeightStatusBadge
│   │   ├── dashboard\                 # KpiCards, DecisionMatrixTable, AlternativeModal
│   │   ├── kriteria\                  # CriteriaTable, WeightSummaryCard
│   │   ├── perhitungan\               # NormalizationTable, WeightedTable, IntervalTable, RubricC7, FormulaCards
│   │   └── hasil\                     # WinnerBanner, RankingTable, ScoreBarChart, ExportCsvButton
│   ├── lib\
│   │   ├── maut\
│   │   │   ├── types.ts               # Tipe data domain SPK MAUT
│   │   │   ├── engine.ts              # Pure functions: normalisasi bobot, mode Raw, mode Skala 1–5
│   │   │   ├── seed-data.ts           # Data baku dari spk_maut_purwakarta.xlsx & rubrik C7
│   │   │   └── csv.ts                 # Generator ekspor CSV (UTF-8 BOM agar rapi di Excel)
│   │   └── supabase\
│   │       ├── client.ts              # Browser Supabase client
│   │       ├── server.ts              # Server Supabase client (cookies)
│   │       └── middleware.ts          # Session refresh & route protection
│   └── middleware.ts                  # Protect route dashboard, redirect ke /login bila belum auth
├── tests\
│   └── maut-engine.test.ts            # Unit test paritas 100% dengan spk_maut_purwakarta.xlsx
├── SPEC.md                            # Dokumen spesifikasi ini
└── .env.example                       # NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY
```

## Database Schema (Supabase PostgreSQL + RLS)

Semua tabel memiliki kolom `user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE` dan mengaktifkan **Row Level Security (RLS)** dengan policy `auth.uid() = user_id` untuk `SELECT`, `INSERT`, `UPDATE`, `DELETE`.

1. **`criteria`**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`
   - `code text NOT NULL` (`C1`..`C7`, unik per `user_id`)
   - `name text NOT NULL`
   - `type text NOT NULL CHECK (type IN ('Benefit', 'Cost'))`
   - `unit text NOT NULL`
   - `raw_weight numeric NOT NULL CHECK (raw_weight > 0)` (bobot awal, misal `5, 4, 3, 3, 2, 2, 1`)
   - `is_qualitative boolean NOT NULL DEFAULT false` (`true` untuk `C7`)
   - `sort_order integer NOT NULL DEFAULT 0`
   - `created_at timestamptz DEFAULT now()`

2. **`alternatives`**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`
   - `code text NOT NULL` (`A1`..`A5`, unik per `user_id`)
   - `name text NOT NULL`
   - `sort_order integer NOT NULL DEFAULT 0`
   - `created_at timestamptz DEFAULT now()`

3. **`evaluations`**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`
   - `alternative_id uuid NOT NULL REFERENCES alternatives(id) ON DELETE CASCADE`
   - `criterion_id uuid NOT NULL REFERENCES criteria(id) ON DELETE CASCADE`
   - `value numeric NOT NULL`
   - `UNIQUE (alternative_id, criterion_id)`

**Auto-Seed & Reset Data Demo:**
- Saat user baru pertama kali masuk dashboard (jika `criteria` milik `user_id` masih kosong), server otomatis menyisipkan 7 kriteria, 5 alternatif, dan 35 nilai evaluasi persis dari `spk_maut_purwakarta.xlsx`.
- Tombol **Reset Data Demo** menghapus seluruh data milik `user_id` aktif lalu menyisipkan ulang data baku Excel.

## Spesifikasi Engine Matematika MAUT

Semua perhitungan dijalankan oleh fungsi murni (*pure functions*) di `src/lib/maut/engine.ts` agar deterministik, mudah diuji, dan bebas angka *hardcode*.

1. **Normalisasi Bobot:**
   - $W_j = \frac{w_j}{\sum_{k=1}^{m} w_k}$ sehingga $\sum W_j = 1.00$.
   - Data baku Excel: $w = [5, 4, 3, 3, 2, 2, 1]$ (total $20$) $\rightarrow W = [0.25, 0.20, 0.15, 0.15, 0.10, 0.10, 0.05]$.

2. **Mode 1 — Nilai Asli (`raw` / `Lembar1`):**
   - Untuk setiap kriteria $j$, hitung $x_j^{\min}$ dan $x_j^{\max}$ dari seluruh alternatif.
   - Jika $x_j^{\min} = x_j^{\max}$, maka $U_{ij} = 0$ (sesuai rumus Excel `IF(min=max, 0, ...)`).
   - Jika **Benefit**: $U_{ij} = \frac{x_{ij} - x_j^{\min}}{x_j^{\max} - x_j^{\min}}$.
   - Jika **Cost**: $U_{ij} = \frac{x_j^{\max} - x_{ij}}{x_j^{\max} - x_j^{\min}}$.
   - Evaluasi Total: $V(A_i) = \sum_{j=1}^{m} (W_j \times U_{ij})$.
   - **Target Paritas Excel (`Lembar1`):**
     - `#1` A5 (Jl. Raya Sadang): `0.7081` (`0.70812594...`)
     - `#2` A3 (Jl. Ibrahim Singadilaga): `0.6625`
     - `#3` A1 (Jl. Veteran): `0.5906` (`0.59061086...`)
     - `#4` A2 (Jl. RE Martadinata): `0.5215` (`0.52153092...`)
     - `#5` A4 (Jl. Raya Bungursari): `0.4250`

3. **Mode 2 — Konversi Skor 1–5 (`scale5` / `Skala_1-5`):**
   - Untuk kriteria kuantitatif (`is_qualitative = false`, yaitu C1–C6):
     - Lebar interval: $i_j = \frac{x_j^{\max} - x_j^{\min}}{5}$.
     - Jika $x_j^{\max} = x_j^{\min}$, skor = `3`.
     - Jika tidak: $k = \text{clamp}\left(\left\lfloor \frac{x_{ij} - x_j^{\min} - 10^{-9}}{i_j} \right\rfloor + 1,\; 1,\; 5\right)$.
     - Untuk **Benefit**: $\text{skor} = k$. Untuk **Cost**: $\text{skor} = 6 - k$.
   - Untuk kriteria kualitatif (`is_qualitative = true`, yaitu C7): gunakan langsung nilai skor 1–5 (beserta rubrik lapangan 1–5).
   - Normalisasi matriks skor 1–5 memproses **semua kriteria sebagai Benefit**: $U_{ij} = \frac{s_{ij} - s_j^{\min}}{s_j^{\max} - s_j^{\min}}$ (atau `0` jika $s_j^{\min} = s_j^{\max}$).
   - Evaluasi Total: $V(A_i) = \sum_{j=1}^{m} (W_j \times U_{ij})$.
   - **Target Paritas Excel (`Skala_1-5`):**
     - `#1` A5 (Jl. Raya Sadang): `0.8000`
     - `#2` A3 (Jl. Ibrahim Singadilaga): `0.6625`
     - `#3` A1 (Jl. Veteran): `0.6250`
     - `#4` A2 (Jl. RE Martadinata): `0.5000`
     - `#5` A4 (Jl. Raya Bungursari): `0.4250`

## Code Style

- TypeScript strict mode, tanpa `any`.
- Komponen UI dipisahkan dari logika bisnis/matematika (`src/lib/maut/`).
- Semua angka metrik menggunakan `tabular-nums` dan presisi konsisten (`0.0000` untuk $V(x)$ dan $U_{ij}$, `0.00` untuk bobot ternormalisasi).

Contoh gaya kode di `src/lib/maut/engine.ts`:

```ts
export type CriterionType = 'Benefit' | 'Cost';
export type CalculationMode = 'raw' | 'scale5';

export function normalizeUtility(
  value: number,
  min: number,
  max: number,
  type: CriterionType
): number {
  if (max === min) return 0;
  return type === 'Benefit'
    ? (value - min) / (max - min)
    : (max - value) / (max - min);
}
```

## Testing Strategy

- **Unit Tests (`vitest`, `tests/maut-engine.test.ts`):**
  - Verifikasi normalisasi bobot awal `[5,4,3,3,2,2,1]` → total `1.00`.
  - Verifikasi seluruh skor $U_{ij}$, $V(x)$, dan peringkat pada **Mode Nilai Asli** cocok hingga 4 desimal dengan `Lembar1` Excel (`0.7081`, `0.6625`, `0.5906`, `0.5215`, `0.4250`).
  - Verifikasi konversi skor 1–5, lebar interval, $U_{ij}$, $V(x)$, dan peringkat pada **Mode Skor 1–5** cocok hingga 4 desimal dengan `Skala_1-5` Excel (`0.8000`, `0.6625`, `0.6250`, `0.5000`, `0.4250`).
  - Verifikasi *edge case*: semua nilai alternatif sama ($x_{\min} = x_{\max} \Rightarrow U = 0$), dan perubahan bobot mengubah skor secara dinamis.
- **Build & Static Checks:** `npm run lint` dan `npm run build` wajib lulus tanpa error.
- **Manual/Browser Verification:** Uji alur Register → Auto-seed → Edit nilai/bobot → Toggle Mode Raw vs Skala 1–5 → Unduh CSV → Reset Data Demo.

## Boundaries

- **Always:**
  - Validasi semua input angka & form (client + server dengan `zod`).
  - Terapkan RLS pada setiap tabel Supabase (`auth.uid() = user_id`).
  - Jalankan `npm test` dan `npm run build` sebelum menyatakan fase selesai.
- **Ask first:**
  - Menambah dependensi besar di luar daftar Tech Stack.
  - Mengubah struktur skema tabel Supabase setelah migrasi awal.
- **Never:**
  - Commit file `.env.local` atau kunci rahasia (`SERVICE_ROLE_KEY`, kredensial Supabase).
  - Hardcode skor akhir MAUT di UI.
  - Menghapus atau men-skip unit test yang gagal.

## Success Criteria

1. Pengguna baru dapat mendaftar (*self-register*) dan login menggunakan email + password, lalu langsung masuk ke dashboard dengan data awal 5 lokasi & 7 kriteria dari `spk_maut_purwakarta.xlsx`.
2. Toggle mode **Nilai Asli** vs **Skor 1–5** mengubah seluruh tampilan KPI, matriks perhitungan, grafik, dan peringkat secara *real-time* dengan hasil persis cocok dengan kedua sheet Excel (`0.7081` vs `0.8000` untuk A5).
3. Pengguna dapat menambah, mengedit nilai (termasuk *inline edit* cepat), dan menghapus alternatif, serta mengubah bobot awal & tipe Benefit/Cost kriteria — semuanya tersimpan permanen di Supabase per akun.
4. Tombol **Reset Data Demo** mengembalikan data akun ke kondisi awal Excel dengan bersih.
5. Tombol **Unduh Hasil (CSV)** menghasilkan file `.csv` yang valid dan langsung bisa dibuka rapi di Microsoft Excel.
6. Seluruh unit test (`npm test`), linter (`npm run lint`), dan production build (`npm run build`) lulus tanpa error.

## Open Questions

1. Apakah lu sudah punya project Supabase aktif (URL + Anon Key) yang siap dipakai sekarang, atau kita siapkan `supabase/schema.sql` + `.env.example` dulu nanti lu tinggal paste kredensialnya?
2. Untuk nama alternatif/kriteria di halaman **Kriteria & Bobot**, apakah cukup edit **bobot awal & tipe (Benefit/Cost)** untuk 7 kriteria C1–C7, atau perlu bisa tambah/hapus kriteria baru juga?
