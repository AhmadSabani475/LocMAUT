# Statement of Intent — LocMAUT Purwakarta

- **Outcome:** Aplikasi web SPK **LocMAUT Purwakarta** untuk pemilihan lokasi cabang UMKM menggunakan metode **MAUT** (*Multi-Attribute Utility Theory*) berbasis **Next.js + Supabase**, dengan tampilan terinspirasi dari desain Stitch (*Deep Navy + Cobalt Blue*, Poppins) yang dieksplorasi agar lebih rapi, modern, dan interaktif.
- **User:** Mahasiswa (untuk demo/presentasi tugas kuliah) dan dosen/penguji yang memvalidasi transparansi perhitungan MAUT; setiap pengguna dapat mendaftar mandiri (*self-register*).
- **Why now:** Menyelesaikan tugas kuliah SPK dengan aplikasi web fungsional yang hasil perhitungannya cocok 100% dengan `spk_maut_purwakarta.xlsx`.
- **Success:**
  1. Self-register & login (email + password via Supabase Auth); setiap akun baru otomatis mendapat data *seed* terisolasi dari Excel (5 alternatif A1–A5 Purwakarta, 7 kriteria C1–C7 dengan bobot awal `5, 4, 3, 3, 2, 2, 1` → normalisasi otomatis total `1.00`) + tombol **Reset Data Demo**.
  2. Mendukung **2 toggle mode perhitungan** sesuai Excel:
     - **Mode Nilai Asli (`Lembar1`):** normalisasi langsung dari nilai kuantitatif (Benefit/Cost), hasil awal A5 = `0.7081`.
     - **Mode Skor 1–5 (`Skala_1-5`):** konversi otomatis C1–C6 ke skor 1–5 berdasarkan 5 interval sama lebar + rubrik lapangan C7, lalu normalisasi semua sebagai Benefit, hasil awal A5 = `0.8000`.
  3. Seluruh 4 menu utama fungsional:
     - *Dashboard & Input Data* (KPI ringkasan, CRUD & edit nilai alternatif).
     - *Kriteria & Bobot (C1–C7)* (edit bobot awal & tipe Benefit/Cost dengan normalisasi otomatis).
     - *Detail Perhitungan MAUT* (matriks normalisasi, kontribusi berbobot, tabel interval & rubrik C7 pada mode 1–5, rumus matematis).
     - *Hasil Peringkat & Ekspor* (sorotan pemenang, tabel peringkat, grafik perbandingan, kesimpulan otomatis, unduh CSV).
- **Constraint:** Wajib **Next.js + Supabase**; rumus & angka default presisi mengikuti `spk_maut_purwakarta.xlsx`; UI bebas ditingkatkan dari Stitch selama identitas visual LocMAUT Purwakarta terjaga.
- **Out of scope:** Multi-role admin, OAuth sosial (Google/GitHub), peta GIS/Google Maps interaktif, kolaborasi real-time antar user, dan alur verifikasi/notifikasi email kompleks.
