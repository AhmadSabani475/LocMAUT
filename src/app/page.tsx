import Link from 'next/link';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { SEED_ALTERNATIVES, SEED_CRITERIA } from '@/lib/maut/seed-data';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { BrandLogo } from '@/components/brand/BrandLogo';

export const dynamic = 'force-dynamic';

export default async function LandingPage() {
  let isLoggedIn = false;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      isLoggedIn = Boolean(user);
    } catch {
      isLoggedIn = false;
    }
  }

  return (
    <div className="min-h-screen bg-surface text-ink flex flex-col">
      <LandingNavbar isLoggedIn={isLoggedIn} />

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero Section */}
        <section
          id="beranda"
          className="scroll-mt-20 max-w-6xl mx-auto px-5 sm:px-8 pt-14 pb-16 lg:pt-20 lg:pb-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 flex flex-col gap-5">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-mint-bg text-mint-ink text-xs font-semibold w-fit">
                SPK Metode MAUT • Kabupaten Purwakarta
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-navy-deep leading-tight tracking-tight">
                Tentukan Lokasi Cabang UMKM Terbaik Secara Objektif &amp;
                Terukur.
              </h1>
              <p className="text-base text-ink-muted leading-relaxed max-w-xl">
                LocMAUT membantu mengevaluasi kandidat kawasan komersial di
                Kabupaten Purwakarta menggunakan metode{' '}
                <strong className="font-semibold text-navy-deep">
                  Multi-Attribute Utility Theory (MAUT)
                </strong>{' '}
                dengan audit perhitungan pertahap, 2 mode kalkulasi, dan laporan
                PDF siap cetak.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={isLoggedIn ? '/dashboard' : '/register'}
                  className="px-6 py-3 rounded-xl bg-accent text-white text-sm font-semibold shadow-2xs hover:bg-accent-hover transition-colors"
                >
                  {isLoggedIn ? 'Masuk ke Dashboard' : 'Mulai Simulasi Sekarang'}
                </Link>
                {!isLoggedIn && (
                  <Link
                    href="/login"
                    className="px-6 py-3 rounded-xl bg-white text-navy-deep border border-outline text-sm font-medium hover:bg-surface-subtle transition-colors"
                  >
                    Sudah Punya Akun
                  </Link>
                )}
              </div>
            </div>

            {/* Clean Summary Preview Card */}
            <div className="lg:col-span-5">
              <div className="card-elevated p-6 flex flex-col gap-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-navy-deep">
                      Pratinjau Hasil Studi Kasus
                    </p>
                    <p className="text-xs text-ink-muted mt-0.5">
                      5 Kawasan Purwakarta • 7 Kriteria
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-mint-bg text-mint-ink text-[11px] font-semibold">
                    Bobot 1.00
                  </span>
                </div>

                <ul className="divide-y divide-outline text-sm">
                  {[
                    {
                      rank: '#1',
                      code: 'A5',
                      name: 'Jl. Raya Sadang (Ciwareng)',
                      score: '0.7081',
                      top: true,
                    },
                    {
                      rank: '#2',
                      code: 'A3',
                      name: 'Jl. Ibrahim Singadilaga',
                      score: '0.6625',
                      top: false,
                    },
                    {
                      rank: '#3',
                      code: 'A1',
                      name: 'Jl. Veteran (Ciseureh)',
                      score: '0.5906',
                      top: false,
                    },
                  ].map((item) => (
                    <li
                      key={item.code}
                      className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-navy-deep truncate">
                          {item.name}
                        </p>
                        <p className="text-xs font-mono text-ink-muted mt-0.5">
                          {item.code} • Peringkat {item.rank}
                        </p>
                      </div>
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                          item.top
                            ? 'px-2.5 py-1 rounded-full bg-mint-bg text-mint-ink'
                            : 'text-navy-deep'
                        }`}
                      >
                        {item.score}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="pt-3 border-t border-outline flex items-center justify-between text-xs text-ink-muted">
                  <span>Mode Nilai Asli &amp; Skor 1–5</span>
                  <span className="font-semibold text-accent">
                    Ekspor PDF &amp; CSV
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section
          id="fitur"
          className="scroll-mt-16 bg-white border-y border-outline py-16 lg:py-20"
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col gap-10">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold text-navy-deep tracking-tight">
                Dirancang untuk Akurasi &amp; Transparansi
              </h2>
              <p className="text-sm text-ink-muted mt-1.5 leading-relaxed">
                Seluruh proses pengambilan keputusan tersaji terbuka dari input
                data mentah hingga rekomendasi akhir.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  num: '01',
                  title: '2 Mode Perhitungan',
                  desc: 'Beralih instan antara Mode Nilai Asli (kuantitatif) dan Mode Konversi Skor 1–5 beserta rubrik lapangan.',
                },
                {
                  num: '02',
                  title: 'Matriks & Bobot Dinamis',
                  desc: 'Edit nilai sel langsung di tabel, ubah bobot awal, dan lihat peringkat diperbarui otomatis.',
                },
                {
                  num: '03',
                  title: 'Audit Pertahap',
                  desc: 'Tinjau normalisasi bobot, matriks utilitas marginal U(x), dan kontribusi berbobot secara transparan.',
                },
                {
                  num: '04',
                  title: 'Laporan PDF & CSV',
                  desc: 'Unduh laporan PDF rapi berisi seluruh tahapan perhitungan dan kesimpulan, atau ekspor data CSV.',
                },
              ].map((f) => (
                <article
                  key={f.num}
                  className="p-6 rounded-2xl bg-surface border border-outline flex flex-col gap-3"
                >
                  <span className="font-mono text-xs font-semibold text-accent bg-accent-tint px-2.5 py-1 rounded-full w-fit">
                    {f.num}
                  </span>
                  <h3 className="text-base font-semibold text-navy-deep">
                    {f.title}
                  </h3>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    {f.desc}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Method Workflow Section */}
        <section id="alur" className="scroll-mt-16 max-w-6xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
          <div className="flex flex-col gap-10">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold text-navy-deep tracking-tight">
                Alur Perhitungan Metode MAUT
              </h2>
              <p className="text-sm text-ink-muted mt-1.5 leading-relaxed">
                Empat langkah matematis terstandar untuk menghasilkan skor
                utilitas total V(x) pada rentang 0.0000 – 1.0000.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                {
                  step: 'Tahap 1',
                  title: 'Normalisasi Bobot',
                  formula: 'Wj = wj / Sum(wk)',
                  note: 'Memastikan total seluruh bobot kriteria tepat 1.00.',
                },
                {
                  step: 'Tahap 2',
                  title: 'Utilitas Marginal',
                  formula: 'U(x) in [0, 1]',
                  note: 'Normalisasi min–max untuk kriteria Benefit dan Cost.',
                },
                {
                  step: 'Tahap 3',
                  title: 'Agregasi Berbobot',
                  formula: 'V(Ai) = Sum(Wj * Uij)',
                  note: 'Mengalikan setiap utilitas dengan bobot ternormalisasi.',
                },
                {
                  step: 'Tahap 4',
                  title: 'Peringkat & PDF',
                  formula: 'Rank #1 = Max V(x)',
                  note: 'Mengurutkan lokasi terbaik dan mencetak laporan.',
                },
              ].map((s) => (
                <div key={s.step} className="card-elevated p-5 flex flex-col gap-2">
                  <span className="text-xs font-semibold text-mint-ink bg-mint-bg px-2.5 py-0.5 rounded-full w-fit">
                    {s.step}
                  </span>
                  <h3 className="text-sm font-semibold text-navy-deep mt-1">
                    {s.title}
                  </h3>
                  <p className="font-mono text-xs font-semibold text-accent">
                    {s.formula}
                  </p>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    {s.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Case Study Overview */}
        <section
          id="studi-kasus"
          className="scroll-mt-20 max-w-6xl mx-auto px-5 sm:px-8 pb-20"
        >
          <div className="card-elevated p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 flex flex-col justify-between gap-5">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-accent">
                  Data Awal Siap Pakai
                </span>
                <h2 className="text-xl font-bold text-navy-deep">
                  Studi Kasus Kabupaten Purwakarta
                </h2>
                <p className="text-sm text-ink-muted leading-relaxed">
                  Setiap akun baru otomatis dilengkapi {SEED_ALTERNATIVES.length}{' '}
                  kandidat kawasan komersial dan {SEED_CRITERIA.length} kriteria
                  evaluasi (4 Benefit, 3 Cost) yang dapat langsung disimulasikan
                  atau disesuaikan.
                </p>
              </div>
              <Link
                href={isLoggedIn ? '/dashboard' : '/register'}
                className="px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-accent-hover transition-colors w-fit"
              >
                {isLoggedIn ? 'Buka Ruang Kerja' : 'Coba Data Studi Kasus'}
              </Link>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-surface border border-outline flex flex-col gap-2">
                <p className="font-semibold text-navy-deep">
                  5 Alternatif Kawasan
                </p>
                <ul className="flex flex-col gap-1.5 text-ink-muted">
                  {SEED_ALTERNATIVES.map((a) => (
                    <li key={a.code} className="truncate">
                      <span className="font-mono font-semibold text-accent mr-1.5">
                        {a.code}
                      </span>
                      {a.name}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-surface border border-outline flex flex-col gap-2">
                <p className="font-semibold text-navy-deep">
                  7 Kriteria Evaluasi
                </p>
                <ul className="flex flex-col gap-1.5 text-ink-muted">
                  {SEED_CRITERIA.map((c) => (
                    <li key={c.code} className="truncate">
                      <span className="font-mono font-semibold text-accent mr-1.5">
                        {c.code}
                      </span>
                      {c.name} ({c.type})
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="bg-white border-t border-outline py-6">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
          <BrandLogo size="sm" subtitle="SPK Lokasi Cabang UMKM" />
          <p>Metode Multi-Attribute Utility Theory (MAUT)</p>
        </div>
      </footer>
    </div>
  );
}
