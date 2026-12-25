# LocMAUT Purwakarta — SPK Pemilihan Lokasi Cabang UMKM (Metode MAUT)

Aplikasi web Sistem Pendukung Keputusan (SPK) untuk pemilihan lokasi cabang UMKM di Kabupaten Purwakarta menggunakan metode **Multi-Attribute Utility Theory (MAUT)** berbasis **Next.js 15 (App Router) + Supabase**.

## Fitur Utama

- **Autentikasi Mandiri (Login & Register):** Pengguna dapat mendaftar sendiri via Supabase Auth. Setiap akun otomatis mendapatkan ruang kerja terisolasi (dilindungi Row Level Security / RLS) dan langsung terisi (*auto-seed*) dengan data studi kasus dari `spk_maut_purwakarta.xlsx`.
- **2 Mode Perhitungan MAUT (Toggle Global):**
  - **Mode Nilai Asli (`Lembar1`):** Normalisasi langsung nilai kuantitatif (Benefit/Cost) → A5 `Kawasan Jl. Raya Sadang (Ciwareng)` = **`0.7081`**.
  - **Mode Skor 1–5 (`Skala_1-5`):** Konversi otomatis kriteria kuantitatif C1–C6 ke 5 kelas interval sama lebar + rubrik lapangan C7, lalu normalisasi semua kriteria sebagai Benefit → A5 = **`0.8000`**.
- **4 Menu Fungsional:**
  1. **Dashboard & Input Data (`/`):** Ringkasan KPI, matriks keputusan interaktif (*klik sel untuk edit cepat*), tambah/edit/hapus alternatif, dan tombol **Reset Data Demo**.
  2. **Kriteria & Bobot (`/kriteria`):** Ubah bobot awal, tipe Benefit/Cost, tambah/hapus kriteria dengan normalisasi bobot otomatis ($\sum W_j = 1.00$).
  3. **Detail Perhitungan MAUT (`/perhitungan`):** Transparansi matriks normalisasi (heatmap), kontribusi berbobot ($W_j \times U_{ij}$), tabel interval & rubrik C7, dan rumus matematis.
  4. **Hasil Peringkat & Ekspor (`/hasil`):** Sorotan rekomendasi #1, tabel peringkat, grafik perbandingan, perbandingan konsistensi 2 mode, dan **Unduh Hasil (CSV)**.

## Cara Setup & Menjalankan

### 1. Siapkan Project Supabase
1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor** di Dashboard Supabase, salin seluruh isi file `supabase/schema.sql`, lalu klik **Run**.
3. *(Disarankan untuk demo tugas)* Buka **Authentication → Providers → Email** lalu matikan opsi **Confirm email**, supaya akun yang baru daftar bisa langsung masuk ke dashboard tanpa perlu cek inbox email.

### 2. Konfigurasi Environment Variable
Salin `.env.example` menjadi `.env.local`, lalu isi dengan kredensial dari **Supabase Dashboard → Project Settings → API**:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 3. Jalankan Aplikasi

```powershell
npm install
npm test       # Jalankan unit test paritas Excel (Lembar1 & Skala_1-5)
npm run dev    # Jalankan server development di http://localhost:3000
```
