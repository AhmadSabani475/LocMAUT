'use client';

import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { calculateMaut, formatMetricValue } from '@/lib/maut/engine';
import { buildRankingCsv } from '@/lib/maut/csv';
import { useCalculationMode } from '@/components/providers/ModeProvider';
import { useWorkspace } from '@/components/providers/WorkspaceProvider';

export function ResultsClient() {
  const { mode } = useCalculationMode();
  const { criteria, alternatives } = useWorkspace();
  const [toast, setToast] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  const rawResult = useMemo(
    () => calculateMaut(criteria, alternatives, 'raw'),
    [criteria, alternatives]
  );
  const scale5Result = useMemo(
    () => calculateMaut(criteria, alternatives, 'scale5'),
    [criteria, alternatives]
  );

  const activeResult = mode === 'raw' ? rawResult : scale5Result;

  const handleDownloadCsv = () => {
    const csv = buildRankingCsv(activeResult);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `locmaut-purwakarta-${mode}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setToast(
      `File CSV berhasil diunduh (${
        mode === 'raw' ? 'Mode Nilai Asli' : 'Mode Skor 1–5'
      }).`
    );
  };

  const handleDownloadPdf = async () => {
    setPdfLoading(true);
    try {
      const { downloadMautPdfReport } = await import('@/lib/maut/pdf');
      downloadMautPdfReport(activeResult);
      setToast(
        `Laporan PDF lengkap (perhitungan pertahap + kesimpulan) berhasil diunduh (${
          mode === 'raw' ? 'Mode Nilai Asli' : 'Mode Skor 1–5'
        }).`
      );
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-2xl font-bold text-navy-deep tracking-tight">
            Hasil Peringkat &amp; Laporan
          </h1>
          <p className="text-sm text-ink-muted">
            Rekomendasi cabang UMKM Purwakarta, rekap perhitungan pertahap, dan
            kesimpulan akhir ({mode === 'raw' ? 'Mode Nilai Asli' : 'Mode Skor 1–5'})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-white text-navy-deep border border-outline text-sm font-medium shadow-2xs hover:bg-surface-subtle transition-colors cursor-pointer"
          >
            Unduh CSV
          </button>

          <button
            type="button"
            disabled={pdfLoading}
            onClick={handleDownloadPdf}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-semibold shadow-2xs hover:bg-accent-hover transition-colors disabled:opacity-60 cursor-pointer"
          >
            {pdfLoading ? 'Menyiapkan PDF...' : 'Unduh Laporan (PDF)'}
          </button>
        </div>
      </header>

      {/* Export Toast */}
      {toast && (
        <div
          role="status"
          className="bg-mint-bg border border-emerald-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-sm text-mint-ink"
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Tutup notifikasi"
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Two-Column Split: Ranked Table + Bar Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Ranked Table */}
        <article className="lg:col-span-6 card-elevated overflow-hidden flex flex-col">
          <header className="px-6 py-4 border-b border-outline">
            <h2 className="text-base font-semibold text-navy-deep">
              Tabel Peringkat Alternatif
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Urutan prioritas cabang berdasarkan skor utilitas total V(x)
            </p>
          </header>
          <div className="w-full overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-subtle border-b border-outline text-xs font-semibold text-navy-deep">
                  <th className="px-4 py-3">Peringkat</th>
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3">Nama Kawasan</th>
                  <th className="px-4 py-3 text-right">Nilai V(x)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline text-sm">
                {activeResult.ranked.map((row) => {
                  const isFirst = row.rank === 1;
                  const isSecond = row.rank === 2;
                  return (
                    <tr
                      key={row.alternativeId}
                      className={
                        isFirst
                          ? 'bg-accent-tint/40'
                          : 'hover:bg-surface transition-colors'
                      }
                    >
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums ${
                            isFirst
                              ? 'bg-mint-bg text-mint-ink'
                              : isSecond
                                ? 'bg-accent-tint text-accent'
                                : 'bg-surface text-ink-muted'
                          }`}
                        >
                          #{row.rank}
                        </span>
                      </td>
                      <td
                        className={`px-4 py-3.5 font-mono text-xs font-semibold ${
                          isFirst ? 'text-accent-ink' : 'text-navy-deep'
                        }`}
                      >
                        {row.code}
                      </td>
                      <td className="px-4 py-3.5 text-navy-deep font-medium">
                        {row.name}
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right font-mono text-sm tabular-nums ${
                          isFirst
                            ? 'font-bold text-accent-ink'
                            : 'font-semibold text-navy-deep'
                        }`}
                      >
                        {row.totalScore.toFixed(4)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </article>

        {/* Horizontal Bar Chart */}
        <article className="lg:col-span-6 card-elevated p-6 flex flex-col justify-between gap-6">
          <header>
            <h2 className="text-base font-semibold text-navy-deep">
              Grafik Perbandingan Skor V(x)
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Skala utilitas total 0.0000 hingga 1.0000
            </p>
          </header>

          <div className="flex flex-col gap-4 my-auto">
            {activeResult.ranked.map((row) => {
              const isFirst = row.rank === 1;
              const pct = Math.min(100, Math.max(0, row.totalScore * 100));
              return (
                <div key={row.alternativeId} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span
                      className={`truncate ${
                        isFirst ? 'text-accent-ink' : 'text-navy-deep'
                      }`}
                    >
                      {row.code} • {row.name}
                    </span>
                    <span
                      className={`font-mono tabular-nums shrink-0 ${
                        isFirst ? 'text-accent-ink' : 'text-navy-deep'
                      }`}
                    >
                      {row.totalScore.toFixed(4)}
                    </span>
                  </div>
                  <div className="w-full h-3.5 rounded-full bg-surface-subtle overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isFirst ? 'bg-accent' : 'bg-navy-deep'
                      }`}
                      style={{ width: `${pct.toFixed(2)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <footer className="pt-3 border-t border-outline flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-accent inline-block" />
                <span>Peringkat #1</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-navy-deep inline-block" />
                <span>Alternatif Lainnya</span>
              </span>
            </div>
            <span className="font-mono font-semibold tabular-nums">
              Selisih #1 vs #2: +{activeResult.marginTopTwo.toFixed(4)}
            </span>
          </footer>
        </article>
      </section>

      {/* Kesimpulan & Rekomendasi Lengkap (matching Excel Kesimpulan block) */}
      {activeResult.best && (
        <article className="card-elevated overflow-hidden">
          <header className="px-6 py-4 border-b border-outline flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-navy-deep">
                Kesimpulan &amp; Rekomendasi Akhir
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Ringkasan keputusan resmi berdasarkan perhitungan MAUT (
                {mode === 'raw' ? 'Mode Nilai Asli' : 'Mode Skor 1–5'})
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-mint-bg text-mint-ink text-xs font-semibold tabular-nums">
              Terbaik #1: V(x) = {activeResult.best.totalScore.toFixed(4)}
            </span>
          </header>

          <div className="p-6 flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-surface border border-outline flex flex-col gap-1">
                <span className="text-xs font-medium text-ink-muted">
                  Rekomendasi Terbaik (#1)
                </span>
                <p className="text-sm font-bold text-navy-deep">
                  {activeResult.best.name}
                </p>
                <span className="text-xs font-mono font-semibold text-mint-ink">
                  {activeResult.best.code} • V(x) ={' '}
                  {activeResult.best.totalScore.toFixed(4)}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-surface border border-outline flex flex-col gap-1">
                <span className="text-xs font-medium text-ink-muted">
                  Alternatif Cadangan (#2)
                </span>
                <p className="text-sm font-bold text-navy-deep">
                  {activeResult.runnerUp?.name ?? '-'}
                </p>
                <span className="text-xs font-mono font-semibold text-accent">
                  {activeResult.runnerUp
                    ? `${activeResult.runnerUp.code} • V(x) = ${activeResult.runnerUp.totalScore.toFixed(4)}`
                    : '-'}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-surface border border-outline flex flex-col gap-1">
                <span className="text-xs font-medium text-ink-muted">
                  Selisih Skor (#1 vs #2)
                </span>
                <p className="text-lg font-bold text-navy-deep font-mono tabular-nums">
                  +{activeResult.marginTopTwo.toFixed(4)}
                </p>
                <span className="text-xs text-ink-muted">
                  Margin keunggulan utilitas
                </span>
              </div>

              <div className="p-4 rounded-xl bg-surface border border-outline flex flex-col gap-1">
                <span className="text-xs font-medium text-ink-muted">
                  Peringkat Terendah
                </span>
                <p className="text-sm font-bold text-navy-deep">
                  {activeResult.worst?.name ?? '-'}
                </p>
                <span className="text-xs font-mono text-ink-muted">
                  {activeResult.worst
                    ? `${activeResult.worst.code} • V(x) = ${activeResult.worst.totalScore.toFixed(4)}`
                    : '-'}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-accent-tint/60 border border-accent/20 text-sm text-navy-deep leading-relaxed">
              <strong className="font-semibold">Ringkasan: </strong>
              {activeResult.summaryText}
            </div>
          </div>
        </article>
      )}

      {/* Rekap Hasil Perhitungan Pertahap (Tahap 1 - 4) */}
      <article className="card-elevated overflow-hidden">
        <header className="px-6 py-4 border-b border-outline flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-navy-deep">
              Hasil Perhitungan Pertahap (Metode MAUT)
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Seluruh tabel tahapan ini juga otomatis tercantum di dalam file Laporan
              PDF
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="text-xs font-semibold text-accent hover:text-accent-hover cursor-pointer"
          >
            Unduh semua tahapan (PDF)
          </button>
        </header>

        <div className="p-6 flex flex-col gap-8">
          {/* Tahap 1: Bobot Ternormalisasi */}
          <div className="flex flex-col gap-2.5">
            <h3 className="text-sm font-semibold text-navy-deep">
              Tahap 1 — Normalisasi Bobot Kriteria (&Sigma;w<sub>j</sub> ={' '}
              {activeResult.totalRawWeight} &rarr; &Sigma;W<sub>j</sub> ={' '}
              {activeResult.totalNormalizedWeight.toFixed(2)})
            </h3>
            <div className="w-full overflow-x-auto border border-outline rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-surface-subtle border-b border-outline font-semibold text-navy-deep">
                    <th className="px-3.5 py-2.5">Kode</th>
                    <th className="px-3.5 py-2.5">Nama Kriteria</th>
                    <th className="px-3.5 py-2.5">Tipe</th>
                    <th className="px-3.5 py-2.5 text-right">Bobot Awal</th>
                    <th className="px-3.5 py-2.5 text-right">Bobot Normal (Wj)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline">
                  {activeResult.criteria.map((c) => (
                    <tr key={c.id} className="hover:bg-surface">
                      <td className="px-3.5 py-2 font-mono font-semibold text-accent">
                        {c.code}
                      </td>
                      <td className="px-3.5 py-2 text-navy-deep">{c.name}</td>
                      <td className="px-3.5 py-2 text-ink-muted">{c.type}</td>
                      <td className="px-3.5 py-2 text-right font-mono tabular-nums">
                        {c.rawWeight}
                      </td>
                      <td className="px-3.5 py-2 text-right font-mono font-semibold text-navy-deep tabular-nums">
                        {c.normalizedWeight.toFixed(4)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tahap 2: Matriks Keputusan / Konversi */}
          <div className="flex flex-col gap-2.5">
            <h3 className="text-sm font-semibold text-navy-deep">
              Tahap 2 —{' '}
              {mode === 'raw'
                ? 'Matriks Keputusan Awal (Nilai Kuantitatif)'
                : 'Matriks Konversi Skor 1–5 (Interval Kuantitatif + Rubrik C7)'}
            </h3>
            <div className="w-full overflow-x-auto border border-outline rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-surface-subtle border-b border-outline font-semibold text-navy-deep">
                    <th className="px-3.5 py-2.5">Kode</th>
                    <th className="px-3.5 py-2.5">Alternatif</th>
                    {activeResult.criteria.map((c) => (
                      <th key={c.id} className="px-3 py-2.5 text-right">
                        {c.code}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline">
                  {activeResult.rows.map((r) => (
                    <tr key={r.alternativeId} className="hover:bg-surface">
                      <td className="px-3.5 py-2 font-mono font-semibold text-accent">
                        {r.code}
                      </td>
                      <td className="px-3.5 py-2 text-navy-deep">{r.name}</td>
                      {activeResult.criteria.map((c) => (
                        <td
                          key={c.id}
                          className="px-3 py-2 text-right font-mono tabular-nums"
                        >
                          {mode === 'raw'
                            ? formatMetricValue(c.code, r.rawValues[c.id] ?? 0)
                            : r.scaleValues[c.id]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tahap 3: Matriks Normalisasi Uij */}
          <div className="flex flex-col gap-2.5">
            <h3 className="text-sm font-semibold text-navy-deep">
              Tahap 3 — Matriks Normalisasi Utilitas Marginal U<sub>ij</sub> (0–1)
            </h3>
            <div className="w-full overflow-x-auto border border-outline rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-surface-subtle border-b border-outline font-semibold text-navy-deep">
                    <th className="px-3.5 py-2.5">Kode</th>
                    <th className="px-3.5 py-2.5">Alternatif</th>
                    {activeResult.criteria.map((c) => (
                      <th key={c.id} className="px-3 py-2.5 text-right">
                        U·{c.code}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline">
                  {activeResult.rows.map((r) => (
                    <tr key={r.alternativeId} className="hover:bg-surface">
                      <td className="px-3.5 py-2 font-mono font-semibold text-accent">
                        {r.code}
                      </td>
                      <td className="px-3.5 py-2 text-navy-deep">{r.name}</td>
                      {activeResult.criteria.map((c) => (
                        <td
                          key={c.id}
                          className="px-3 py-2 text-right font-mono tabular-nums"
                        >
                          {(r.utilities[c.id] ?? 0).toFixed(4)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tahap 4: Kontribusi Berbobot & V(x) */}
          <div className="flex flex-col gap-2.5">
            <h3 className="text-sm font-semibold text-navy-deep">
              Tahap 4 — Kontribusi Berbobot (W<sub>j</sub> &times; U<sub>ij</sub>)
              &amp; Total Evaluasi V(x)
            </h3>
            <div className="w-full overflow-x-auto border border-outline rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-surface-subtle border-b border-outline font-semibold text-navy-deep">
                    <th className="px-3.5 py-2.5">Kode</th>
                    <th className="px-3.5 py-2.5">Alternatif</th>
                    {activeResult.criteria.map((c) => (
                      <th key={c.id} className="px-3 py-2.5 text-right">
                        W·{c.code}
                      </th>
                    ))}
                    <th className="px-3.5 py-2.5 text-right">Total V(x)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline">
                  {activeResult.rows.map((r) => (
                    <tr key={r.alternativeId} className="hover:bg-surface">
                      <td className="px-3.5 py-2 font-mono font-semibold text-accent">
                        {r.code}
                      </td>
                      <td className="px-3.5 py-2 text-navy-deep">{r.name}</td>
                      {activeResult.criteria.map((c) => (
                        <td
                          key={c.id}
                          className="px-3 py-2 text-right font-mono tabular-nums"
                        >
                          {(r.weightedUtilities[c.id] ?? 0).toFixed(4)}
                        </td>
                      ))}
                      <td className="px-3.5 py-2 text-right font-mono font-bold text-accent-ink tabular-nums">
                        {r.totalScore.toFixed(4)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </article>

      {/* Side-by-Side Comparison: Raw vs Scale 1-5 */}
      <article className="card-elevated overflow-hidden">
        <header className="px-6 py-4 border-b border-outline">
          <h2 className="text-base font-semibold text-navy-deep">
            Perbandingan Konsistensi: Mode Nilai Asli vs Mode Skor 1–5
          </h2>
          <p className="text-xs text-ink-muted mt-0.5">
            Membandingkan hasil akhir kedua metode pada Excel (Lembar1 &amp;
            Skala_1-5) secara berdampingan
          </p>
        </header>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-surface-subtle border-b border-outline text-xs font-semibold text-navy-deep">
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3">Nama Kawasan</th>
                <th className="px-4 py-3 text-right">V(x) Nilai Asli</th>
                <th className="px-4 py-3 text-center">Rank Asli</th>
                <th className="px-4 py-3 text-right">V(x) Skor 1–5</th>
                <th className="px-4 py-3 text-center">Rank 1–5</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {rawResult.ranked.map((rawRow) => {
                const s5Row = scale5Result.rows.find(
                  (r) => r.alternativeId === rawRow.alternativeId
                );
                return (
                  <tr
                    key={rawRow.alternativeId}
                    className="hover:bg-surface transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-accent">
                      {rawRow.code}
                    </td>
                    <td className="px-4 py-3 text-navy-deep">{rawRow.name}</td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                      {rawRow.totalScore.toFixed(4)}
                    </td>
                    <td className="px-4 py-3 text-center font-mono text-xs font-semibold">
                      #{rawRow.rank}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                      {s5Row ? s5Row.totalScore.toFixed(4) : '-'}
                    </td>
                    <td className="px-4 py-3 text-center font-mono text-xs font-semibold">
                      {s5Row ? `#${s5Row.rank}` : '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </article>
    </div>
  );
}
