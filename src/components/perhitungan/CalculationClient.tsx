'use client';

import { useMemo, useState } from 'react';
import { calculateMaut, formatMetricValue } from '@/lib/maut/engine';
import { QUALITATIVE_RUBRIC_C7 } from '@/lib/maut/seed-data';
import { useCalculationMode } from '@/components/providers/ModeProvider';
import { useWorkspace } from '@/components/providers/WorkspaceProvider';

type CalcTab = 'norm' | 'weighted' | 'scale5' | 'formula';

function utilityShadeClass(val: number): string {
  if (val <= 0) return 'bg-surface-subtle text-ink-muted';
  if (val >= 0.999) return 'bg-accent text-white font-semibold';
  if (val >= 0.75) return 'bg-accent/25 text-navy-deep font-medium';
  if (val >= 0.45) return 'bg-accent/15 text-navy-deep';
  return 'bg-accent/5 text-navy-deep';
}

export function CalculationClient() {
  const { mode } = useCalculationMode();
  const { criteria, alternatives } = useWorkspace();
  const [activeTab, setActiveTab] = useState<CalcTab>('norm');
  const [pdfLoading, setPdfLoading] = useState(false);

  const result = useMemo(
    () => calculateMaut(criteria, alternatives, mode),
    [criteria, alternatives, mode]
  );

  const handleDownloadPdf = async () => {
    setPdfLoading(true);
    try {
      const { downloadMautPdfReport } = await import('@/lib/maut/pdf');
      downloadMautPdfReport(result);
    } finally {
      setPdfLoading(false);
    }
  };

  const quantitativeCriteria = result.criteria.filter((c) => !c.isQualitative);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-navy-deep tracking-tight">
            Detail Perhitungan MAUT
          </h1>
          <p className="text-sm text-ink-muted">
            Audit lengkap langkah normalisasi utilitas marginal U<sub>ij</sub>,
            kontribusi berbobot W<sub>j</sub> &times; U<sub>ij</sub>, hingga
            interval konversi skor 1–5.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-mint-bg text-mint-ink text-xs font-semibold w-fit">
            {mode === 'raw'
              ? 'Mode Nilai Asli (Lembar1)'
              : 'Mode Skor 1–5 (Skala_1-5)'}
          </span>
          <button
            type="button"
            disabled={pdfLoading}
            onClick={handleDownloadPdf}
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-accent text-white text-xs font-semibold shadow-2xs hover:bg-accent-hover transition-colors disabled:opacity-60 cursor-pointer"
          >
            {pdfLoading ? 'Menyiapkan PDF...' : 'Unduh Laporan (PDF)'}
          </button>
        </div>
      </header>

      {/* Main Transparency Card */}
      <article className="card-elevated overflow-hidden">
        <header className="px-6 py-4 border-b border-outline flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-lg font-semibold text-navy-deep">
              Transparansi Tahapan MAUT
            </h2>
            <p className="text-xs text-ink-muted">
              Pilih tab di samping untuk meninjau setiap langkah matematis
            </p>
          </div>

          <div
            role="tablist"
            className="inline-flex flex-wrap items-center gap-1 bg-surface-subtle p-1 rounded-xl border border-outline"
          >
            {(
              [
                { id: 'norm', label: 'Matriks Normalisasi (0–1)' },
                { id: 'weighted', label: 'Kontribusi Berbobot (Wj × Uij)' },
                { id: 'scale5', label: 'Konversi Skor 1–5 & Rubrik' },
                { id: 'formula', label: 'Rumus Matematis' },
              ] as { id: CalcTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-accent text-white shadow-xs'
                    : 'text-ink-muted hover:text-navy-deep'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </header>

        {/* Tab 1: Normalization Matrix */}
        {activeTab === 'norm' && (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-subtle border-b border-outline text-xs font-semibold text-navy-deep">
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3 min-w-[210px]">Alternatif Lokasi</th>
                  {result.criteria.map((c) => (
                    <th key={c.id} className="px-3 py-3 text-right">
                      {c.code} ({mode === 'scale5' ? 'Benefit' : c.type})
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline text-sm">
                {result.rows.map((row) => {
                  const isTop = result.best?.alternativeId === row.alternativeId;
                  return (
                    <tr
                      key={row.alternativeId}
                      className={
                        isTop
                          ? 'bg-accent-tint/35'
                          : 'hover:bg-surface transition-colors'
                      }
                    >
                      <td
                        className={`px-4 py-3 font-mono text-xs font-semibold ${
                          isTop ? 'text-accent-ink' : 'text-navy-deep'
                        }`}
                      >
                        {row.code}
                      </td>
                      <td className="px-4 py-3 text-navy-deep">{row.name}</td>
                      {result.criteria.map((c) => {
                        const u = row.utilities[c.id] ?? 0;
                        return (
                          <td
                            key={c.id}
                            className="px-3 py-3 text-right tabular-nums"
                          >
                            <span
                              className={`inline-block px-2.5 py-1 rounded-md font-mono text-xs ${utilityShadeClass(
                                u
                              )}`}
                            >
                              {u.toFixed(4)}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Weighted Contribution */}
        {activeTab === 'weighted' && (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-subtle border-b border-outline text-xs font-semibold text-navy-deep">
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3 min-w-[210px]">Alternatif Lokasi</th>
                  {result.criteria.map((c) => (
                    <th key={c.id} className="px-3 py-3 text-right">
                      W·{c.code} ({c.normalizedWeight.toFixed(2)})
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right">Total V(x)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline text-sm">
                {result.rows.map((row) => {
                  const isTop = result.best?.alternativeId === row.alternativeId;
                  return (
                    <tr
                      key={row.alternativeId}
                      className={
                        isTop
                          ? 'bg-accent-tint/35'
                          : 'hover:bg-surface transition-colors'
                      }
                    >
                      <td
                        className={`px-4 py-3 font-mono text-xs font-semibold ${
                          isTop ? 'text-accent-ink' : 'text-navy-deep'
                        }`}
                      >
                        {row.code}
                      </td>
                      <td className="px-4 py-3 text-navy-deep">{row.name}</td>
                      {result.criteria.map((c) => (
                        <td
                          key={c.id}
                          className="px-3 py-3 font-mono text-xs text-navy-deep text-right tabular-nums"
                        >
                          {(row.weightedUtilities[c.id] ?? 0).toFixed(4)}
                        </td>
                      ))}
                      <td className="px-4 py-3 text-right font-mono text-xs font-bold text-accent-ink tabular-nums">
                        {row.totalScore.toFixed(4)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Scale 1-5 Conversion, Intervals & C7 Rubric */}
        {activeTab === 'scale5' && (
          <div className="p-6 flex flex-col gap-8">
            {/* Table A: Interval Summary & Ranges */}
            <div className="flex flex-col gap-3">
              <div>
                <h3 className="text-base font-semibold text-navy-deep">
                  1. Rekapitulasi Interval &amp; Rentang Skor 1–5 (Kriteria
                  Kuantitatif)
                </h3>
                <p className="text-xs text-ink-muted">
                  Lebar interval i = (X<sub>max</sub> &minus; X<sub>min</sub>) / 5.
                  Untuk kriteria Cost, arah skor dibalik sehingga Skor 5 selalu
                  berarti terbaik.
                </p>
              </div>
              <div className="w-full overflow-x-auto border border-outline rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-surface-subtle border-b border-outline font-semibold text-navy-deep">
                      <th className="px-3 py-2.5">Kode</th>
                      <th className="px-3 py-2.5">Tipe</th>
                      <th className="px-3 py-2.5 text-right">Min</th>
                      <th className="px-3 py-2.5 text-right">Max</th>
                      <th className="px-3 py-2.5 text-right">Lebar (i)</th>
                      <th className="px-3 py-2.5">Skor 1</th>
                      <th className="px-3 py-2.5">Skor 2</th>
                      <th className="px-3 py-2.5">Skor 3</th>
                      <th className="px-3 py-2.5">Skor 4</th>
                      <th className="px-3 py-2.5">Skor 5</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline">
                    {quantitativeCriteria.map((c) => (
                      <tr key={c.id} className="hover:bg-surface">
                        <td className="px-3 py-2.5 font-mono font-semibold text-navy-deep">
                          {c.code}
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`px-2 py-0.5 rounded-full font-semibold ${
                              c.type === 'Benefit'
                                ? 'bg-accent-tint text-accent-ink'
                                : 'bg-surface-subtle text-navy-deep'
                            }`}
                          >
                            {c.type}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right tabular-nums">
                          {formatMetricValue(c.code, c.rawMin)}
                        </td>
                        <td className="px-3 py-2.5 text-right tabular-nums">
                          {formatMetricValue(c.code, c.rawMax)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                          {Number.isInteger(c.intervalWidth)
                            ? c.intervalWidth
                            : c.intervalWidth.toFixed(2)}
                        </td>
                        {c.intervalRanges.map((range, idx) => (
                          <td
                            key={idx}
                            className="px-3 py-2.5 font-mono text-[11px] text-ink-subtle whitespace-nowrap"
                          >
                            {range}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Table B: Converted 1-5 Matrix */}
            <div className="flex flex-col gap-3">
              <h3 className="text-base font-semibold text-navy-deep">
                2. Matriks Konversi Skor 1–5 (Semua Kriteria)
              </h3>
              <div className="w-full overflow-x-auto border border-outline rounded-xl">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-surface-subtle border-b border-outline text-xs font-semibold text-navy-deep">
                      <th className="px-4 py-2.5">Kode</th>
                      <th className="px-4 py-2.5">Alternatif Lokasi</th>
                      {result.criteria.map((c) => (
                        <th key={c.id} className="px-3 py-2.5 text-right">
                          {c.code}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline">
                    {result.rows.map((row) => (
                      <tr key={row.alternativeId} className="hover:bg-surface">
                        <td className="px-4 py-2.5 font-mono text-xs font-semibold text-navy-deep">
                          {row.code}
                        </td>
                        <td className="px-4 py-2.5 text-navy-deep">{row.name}</td>
                        {result.criteria.map((c) => (
                          <td
                            key={c.id}
                            className="px-3 py-2.5 text-right font-mono text-xs font-semibold tabular-nums text-navy-deep"
                          >
                            {row.scaleValues[c.id]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-surface-subtle border-t border-outline text-xs font-semibold">
                    <tr className="border-b border-outline">
                      <td colSpan={2} className="px-4 py-2 text-ink-muted">
                        Min (Skor 1–5)
                      </td>
                      {result.criteria.map((c) => (
                        <td
                          key={c.id}
                          className="px-3 py-2 text-right font-mono tabular-nums text-navy-deep"
                        >
                          {c.scaleMin}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td colSpan={2} className="px-4 py-2 text-ink-muted">
                        Max (Skor 1–5)
                      </td>
                      {result.criteria.map((c) => (
                        <td
                          key={c.id}
                          className="px-3 py-2 text-right font-mono tabular-nums text-navy-deep"
                        >
                          {c.scaleMax}
                        </td>
                      ))}
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Table C: Qualitative Rubric C7 */}
            <div className="flex flex-col gap-3">
              <h3 className="text-base font-semibold text-navy-deep">
                3. Rubrik Penilaian Skala 1–5 Kriteria Kualitatif (C7 — Keamanan &amp;
                Risiko Banjir)
              </h3>
              <div className="w-full overflow-x-auto border border-outline rounded-xl">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-surface-subtle border-b border-outline text-xs font-semibold text-navy-deep">
                      <th className="px-4 py-2.5 w-20">Skor</th>
                      <th className="px-4 py-2.5 w-44">Kategori Kecocokan</th>
                      <th className="px-4 py-2.5">Indikator Penilaian Lapangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline">
                    {QUALITATIVE_RUBRIC_C7.map((item) => (
                      <tr key={item.score} className="hover:bg-surface">
                        <td className="px-4 py-2.5 font-mono font-bold text-accent-ink">
                          {item.score}
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-navy-deep">
                          {item.category}
                        </td>
                        <td className="px-4 py-2.5 text-ink-subtle">
                          {item.indicator}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Mathematical Formulas */}
        {activeTab === 'formula' && (
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-xl bg-surface border border-outline flex flex-col gap-2">
              <span className="text-xs font-semibold text-accent-ink">
                1. Normalisasi Bobot Kriteria
              </span>
              <p className="font-mono text-sm font-semibold text-navy-deep">
                W_j = w_j / &Sigma;(w_k) &nbsp; dengan &nbsp; &Sigma;W_j = 1.00
              </p>
              <p className="text-xs text-ink-muted leading-relaxed">
                Bobot awal setiap kriteria dibagi total seluruh bobot awal sehingga
                jumlah bobot ternormalisasi selalu tepat 1.00.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-surface border border-outline flex flex-col gap-2">
              <span className="text-xs font-semibold text-accent-ink">
                2. Normalisasi Utilitas Marginal — Benefit
              </span>
              <p className="font-mono text-sm font-semibold text-navy-deep">
                U(x) = (x - min) / (max - min)
              </p>
              <p className="text-xs text-ink-muted leading-relaxed">
                Digunakan untuk kriteria yang nilainya semakin besar semakin baik
                (C1, C2, C4, C7) serta seluruh kriteria pada Mode Skor 1–5. Jika min
                = max, maka U(x) = 0.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-surface border border-outline flex flex-col gap-2">
              <span className="text-xs font-semibold text-accent-ink">
                3. Normalisasi Utilitas Marginal — Cost
              </span>
              <p className="font-mono text-sm font-semibold text-navy-deep">
                U(x) = (max - x) / (max - min)
              </p>
              <p className="text-xs text-ink-muted leading-relaxed">
                Digunakan pada Mode Nilai Asli untuk kriteria yang semakin rendah
                semakin menguntungkan (C3 Biaya Sewa, C5 Jarak Fasum, C6 Kompetitor).
              </p>
            </div>

            <div className="p-5 rounded-xl bg-surface border border-outline flex flex-col gap-2">
              <span className="text-xs font-semibold text-accent-ink">
                4. Evaluasi Total V(x) &amp; Pemeringkatan
              </span>
              <p className="font-mono text-sm font-semibold text-navy-deep">
                V(A_i) = &Sigma; (W_j &times; U_ij)
              </p>
              <p className="text-xs text-ink-muted leading-relaxed">
                Nilai utilitas total berkisar antara 0.0000 hingga 1.0000. Alternatif
                dengan nilai V(x) tertinggi menjadi rekomendasi lokasi cabang #1.
              </p>
            </div>
          </div>
        )}
      </article>

      {/* Kesimpulan Ringkas di Halaman Perhitungan */}
      {result.best && (
        <article className="card-elevated p-6 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-navy-deep">
              Kesimpulan Perhitungan
            </h2>
            <span className="px-3 py-1 rounded-full bg-mint-bg text-mint-ink text-xs font-semibold font-mono tabular-nums">
              #1 {result.best.code} • V(x) = {result.best.totalScore.toFixed(4)}
            </span>
          </div>
          <p className="text-sm text-ink-subtle leading-relaxed">
            {result.summaryText}
          </p>
        </article>
      )}
    </div>
  );
}
