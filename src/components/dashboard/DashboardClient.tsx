'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState, useTransition } from 'react';
import { Pencil, Trash2, X } from 'lucide-react';
import type { Alternative } from '@/lib/maut/types';
import { calculateMaut, formatMetricValue } from '@/lib/maut/engine';
import { useCalculationMode } from '@/components/providers/ModeProvider';
import { useWorkspace } from '@/components/providers/WorkspaceProvider';
import {
  createAlternativeAction,
  deleteAlternativeAction,
  resetDemoDataAction,
  updateAlternativeAction,
  upsertEvaluationAction,
} from '@/app/actions/spk';

export function DashboardClient() {
  const router = useRouter();
  const { mode } = useCalculationMode();
  const { criteria: initialCriteria, alternatives, setAlternatives } = useWorkspace();
  const [editingCell, setEditingCell] = useState<{
    altId: string;
    critId: string;
    draft: string;
  } | null>(null);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingAltId, setEditingAltId] = useState<string | null>(null);
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const result = useMemo(
    () => calculateMaut(initialCriteria, alternatives, mode),
    [initialCriteria, alternatives, mode]
  );

  const benefitCount = initialCriteria.filter((c) => c.type === 'Benefit').length;
  const costCount = initialCriteria.length - benefitCount;

  const openCreateModal = () => {
    const nextNum = alternatives.length + 1;
    setModalMode('create');
    setEditingAltId(null);
    setFormCode(`A${nextNum}`);
    setFormName('');
    const defaults: Record<string, string> = {};
    for (const c of initialCriteria) {
      defaults[c.id] = c.isQualitative ? '4' : '0';
    }
    setFormValues(defaults);
  };

  const openEditModal = (alt: Alternative) => {
    setModalMode('edit');
    setEditingAltId(alt.id);
    setFormCode(alt.code);
    setFormName(alt.name);
    const vals: Record<string, string> = {};
    for (const c of initialCriteria) {
      vals[c.id] = String(alt.values[c.id] ?? 0);
    }
    setFormValues(vals);
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingAltId(null);
  };

  const commitCellEdit = () => {
    if (!editingCell) return;
    const { altId, critId, draft } = editingCell;
    const parsed = Number(draft);
    setEditingCell(null);

    if (!Number.isFinite(parsed)) {
      setFeedback({ type: 'error', text: 'Nilai harus berupa angka yang valid.' });
      return;
    }

    const prevAlternatives = alternatives;
    setAlternatives((curr) =>
      curr.map((alt) =>
        alt.id === altId
          ? { ...alt, values: { ...alt.values, [critId]: parsed } }
          : alt
      )
    );

    startTransition(async () => {
      const res = await upsertEvaluationAction({
        alternativeId: altId,
        criterionId: critId,
        value: parsed,
      });
      if (!res.ok) {
        setAlternatives(prevAlternatives);
        setFeedback({ type: 'error', text: res.error ?? 'Gagal menyimpan nilai.' });
      } else {
        setFeedback({
          type: 'success',
          text: 'Nilai sel diperbarui & peringkat MAUT otomatis dihitung ulang.',
        });
      }
    });
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericValues: Record<string, number> = {};
    for (const c of initialCriteria) {
      const n = Number(formValues[c.id] ?? 0);
      if (!Number.isFinite(n)) {
        setFeedback({
          type: 'error',
          text: `Nilai untuk ${c.code} harus berupa angka.`,
        });
        return;
      }
      numericValues[c.id] = n;
    }

    startTransition(async () => {
      const res =
        modalMode === 'edit' && editingAltId
          ? await updateAlternativeAction(editingAltId, {
              code: formCode,
              name: formName,
              values: numericValues,
            })
          : await createAlternativeAction({
              code: formCode,
              name: formName,
              values: numericValues,
            });

      if (!res.ok) {
        setFeedback({ type: 'error', text: res.error ?? 'Gagal menyimpan data.' });
      } else {
        closeModal();
        setFeedback({
          type: 'success',
          text:
            modalMode === 'edit'
              ? 'Alternatif berhasil diperbarui.'
              : 'Alternatif baru berhasil ditambahkan.',
        });
        router.refresh();
      }
    });
  };

  const handleDelete = (alt: Alternative) => {
    if (!window.confirm(`Hapus alternatif "${alt.code} — ${alt.name}"?`)) return;
    startTransition(async () => {
      const res = await deleteAlternativeAction(alt.id);
      if (!res.ok) {
        setFeedback({ type: 'error', text: res.error ?? 'Gagal menghapus.' });
      } else {
        setAlternatives((curr) => curr.filter((a) => a.id !== alt.id));
        setFeedback({
          type: 'success',
          text: `Alternatif ${alt.code} berhasil dihapus.`,
        });
      }
    });
  };

  const handleResetDemo = () => {
    if (
      !window.confirm(
        'Reset seluruh kriteria & alternatif akun Anda kembali ke data baku spk_maut_purwakarta.xlsx?'
      )
    ) {
      return;
    }
    startTransition(async () => {
      const res = await resetDemoDataAction();
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: res.error ?? 'Gagal mereset data demo.',
        });
      } else {
        setFeedback({
          type: 'success',
          text: 'Data berhasil dikembalikan ke kondisi awal Excel.',
        });
        router.refresh();
      }
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Title & Action Buttons (matching reference layout) */}
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-2xl font-bold text-navy-deep tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-ink-muted">
            Kabupaten Purwakarta — Evaluasi Multi-Kriteria Lokasi Cabang UMKM (
            {mode === 'raw' ? 'Mode Nilai Asli' : 'Mode Skor 1–5'})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleResetDemo}
            disabled={isPending}
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-white text-navy-deep border border-outline text-sm font-medium shadow-2xs hover:bg-surface-subtle transition-colors disabled:opacity-60 cursor-pointer"
          >
            Reset Data Demo
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-accent text-white text-sm font-semibold shadow-2xs hover:bg-accent-hover transition-colors cursor-pointer"
          >
            Tambah Alternatif
          </button>
        </div>
      </header>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-sm border ${
            feedback.type === 'success'
              ? 'bg-mint-bg border-emerald-200 text-mint-ink'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Tutup notifikasi"
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 4 KPI Cards Row (matching reference with mint-emerald badges) */}
      <section
        aria-label="Ringkasan Evaluasi"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <article className="card-elevated p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">
              Total Alternatif
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-mint-bg text-mint-ink text-[11px] font-semibold">
              Terdaftar
            </span>
          </div>
          <p className="text-3xl font-bold text-navy-deep tabular-nums">
            {alternatives.length}
          </p>
        </article>

        <article className="card-elevated p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">
              Total Kriteria
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-mint-bg text-mint-ink text-[11px] font-semibold">
              {benefitCount}B • {costCount}C
            </span>
          </div>
          <p className="text-3xl font-bold text-navy-deep tabular-nums">
            {initialCriteria.length}
          </p>
        </article>

        <article className="card-elevated p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">
              Skor Terbaik #1
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-mint-bg text-mint-ink text-[11px] font-semibold font-mono">
              {result.best?.code ?? '-'}
            </span>
          </div>
          <p className="text-3xl font-bold text-navy-deep tabular-nums">
            {result.best ? result.best.totalScore.toFixed(4) : '0.0000'}
          </p>
        </article>

        <article className="card-elevated p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">
              Selisih #1 vs #2
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-mint-bg text-mint-ink text-[11px] font-semibold tabular-nums">
              +{result.marginTopTwo.toFixed(4)} poin
            </span>
          </div>
          <p className="text-base font-bold text-navy-deep leading-snug truncate">
            {result.best?.name ?? 'Belum ada data'}
          </p>
        </article>
      </section>

      {/* Two-Column Split (matching reference: 8 cols main table + 4 cols top ranking list) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Matriks Keputusan Alternatif */}
        <article className="xl:col-span-8 card-elevated overflow-hidden">
          <header className="px-6 py-5 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-navy-deep">
                Matriks Keputusan Alternatif
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Klik nilai sel mana pun untuk edit langsung (tersimpan ke Supabase)
              </p>
            </div>
            <Link
              href="/perhitungan"
              className="text-xs font-semibold text-accent hover:text-accent-hover shrink-0 mt-0.5"
            >
              Lihat detail MAUT
            </Link>
          </header>

          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline text-[12px] font-medium text-ink-muted">
                  <th className="px-6 py-3">Kode</th>
                  <th className="px-3 py-3 min-w-[190px]">Alternatif Lokasi</th>
                  {result.criteria.map((c) => (
                    <th
                      key={c.id}
                      className="px-2.5 py-3 text-right whitespace-nowrap"
                      title={`${c.name} (${c.unit}) • ${c.type}`}
                    >
                      {c.code}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline text-[13.5px]">
                {result.rows.map((row) => {
                  const altObj = alternatives.find(
                    (a) => a.id === row.alternativeId
                  )!;
                  const isBest = result.best?.alternativeId === row.alternativeId;

                  return (
                    <tr
                      key={row.alternativeId}
                      className="hover:bg-surface/70 transition-colors"
                    >
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-accent">
                        {row.code}
                      </td>
                      <td className="px-3 py-3.5 text-navy-deep font-medium">
                        {row.name}
                      </td>
                      {result.criteria.map((c) => {
                        const isEditing =
                          editingCell?.altId === row.alternativeId &&
                          editingCell?.critId === c.id;
                        const rawVal = row.rawValues[c.id] ?? 0;
                        const scaleVal = row.scaleValues[c.id] ?? 0;

                        return (
                          <td
                            key={c.id}
                            className="px-2.5 py-2.5 text-right tabular-nums text-xs"
                          >
                            {isEditing ? (
                              <input
                                type="number"
                                step="any"
                                autoFocus
                                value={editingCell.draft}
                                onChange={(e) =>
                                  setEditingCell({
                                    ...editingCell,
                                    draft: e.target.value,
                                  })
                                }
                                onBlur={commitCellEdit}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') commitCellEdit();
                                  if (e.key === 'Escape') setEditingCell(null);
                                }}
                                className="w-20 px-2 py-1 text-right rounded-lg border border-accent bg-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-accent/30"
                              />
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingCell({
                                    altId: row.alternativeId,
                                    critId: c.id,
                                    draft: String(rawVal),
                                  })
                                }
                                title={`Klik untuk ubah ${c.code} (${c.unit})`}
                                className="inline-flex flex-col items-end px-1.5 py-1 rounded-md hover:bg-accent-tint/70 hover:text-accent transition-colors cursor-pointer"
                              >
                                <span className="text-ink-subtle font-medium">
                                  {formatMetricValue(c.code, rawVal)}
                                </span>
                                {mode === 'scale5' && (
                                  <span className="text-[10px] font-mono text-accent">
                                    S:{scaleVal}
                                  </span>
                                )}
                              </button>
                            )}
                          </td>
                        );
                      })}
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            isBest
                              ? 'bg-mint-bg text-mint-ink'
                              : 'bg-surface text-ink-muted'
                          }`}
                        >
                          {isBest ? 'Terbaik #1' : `Rank #${row.rank}`}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(altObj)}
                            title="Edit alternatif"
                            className="p-1.5 rounded-lg text-ink-muted hover:text-accent hover:bg-accent-tint transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(altObj)}
                            title="Hapus alternatif"
                            className="p-1.5 rounded-lg text-ink-muted hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="border-t border-outline bg-surface-subtle/70 text-[11px] text-ink-muted">
                <tr className="border-b border-outline/60">
                  <td colSpan={2} className="px-6 py-2 font-semibold">
                    Min ({mode === 'raw' ? 'Asli' : 'Skor 1–5'})
                  </td>
                  {result.criteria.map((c) => (
                    <td
                      key={c.id}
                      className="px-2.5 py-2 text-right font-mono font-semibold text-navy-deep tabular-nums"
                    >
                      {mode === 'raw'
                        ? formatMetricValue(c.code, c.rawMin)
                        : c.scaleMin}
                    </td>
                  ))}
                  <td colSpan={2} />
                </tr>
                <tr>
                  <td colSpan={2} className="px-6 py-2 font-semibold">
                    Max ({mode === 'raw' ? 'Asli' : 'Skor 1–5'})
                  </td>
                  {result.criteria.map((c) => (
                    <td
                      key={c.id}
                      className="px-2.5 py-2 text-right font-mono font-semibold text-navy-deep tabular-nums"
                    >
                      {mode === 'raw'
                        ? formatMetricValue(c.code, c.rawMax)
                        : c.scaleMax}
                    </td>
                  ))}
                  <td colSpan={2} />
                </tr>
              </tfoot>
            </table>
          </div>
        </article>

        {/* Right: Top Peringkat Lokasi (matching "Most Used Materials" card) */}
        <article className="xl:col-span-4 card-elevated p-6 flex flex-col gap-5">
          <header className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-navy-deep">
                Peringkat Lokasi MAUT
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Urutan skor utilitas total V(x)
              </p>
            </div>
            <Link
              href="/hasil"
              className="text-xs font-semibold text-accent hover:text-accent-hover shrink-0 mt-0.5"
            >
              Semua hasil
            </Link>
          </header>

          <ul className="divide-y divide-outline">
            {result.ranked.map((row) => {
              const isTop = row.rank === 1;
              return (
                <li
                  key={row.alternativeId}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-navy-deep truncate">
                      {row.name}
                    </p>
                    <p className="text-xs font-mono text-ink-muted mt-0.5">
                      {row.code} • Peringkat #{row.rank}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-semibold font-mono tabular-nums shrink-0 ${
                      isTop
                        ? 'px-2.5 py-1 rounded-full bg-mint-bg text-mint-ink'
                        : 'text-navy-deep'
                    }`}
                  >
                    {row.totalScore.toFixed(4)}
                  </span>
                </li>
              );
            })}
          </ul>
        </article>
      </section>

      {/* Add / Edit Alternative Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 bg-navy-deep/35 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-outline rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-outline flex items-center justify-between">
              <h3 className="text-base font-semibold text-navy-deep">
                {modalMode === 'edit'
                  ? 'Edit Alternatif Lokasi'
                  : 'Tambah Alternatif Lokasi'}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup dialog"
                className="p-1.5 rounded-lg text-ink-muted hover:bg-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleModalSubmit} className="p-6 flex flex-col gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-navy-deep">Kode</span>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="A6"
                    className="px-3 py-2 rounded-xl border border-outline-strong text-sm font-mono focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
                  />
                </label>
                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-xs font-semibold text-navy-deep">
                    Nama Kawasan
                  </span>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Contoh: Kawasan Jl. Basuki Rahmat"
                    className="px-3 py-2 rounded-xl border border-outline-strong text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {initialCriteria.map((c) => (
                  <label key={c.id} className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-navy-deep truncate">
                      {c.code} ({c.unit})
                    </span>
                    <input
                      type="number"
                      step="any"
                      required
                      min={c.isQualitative ? 1 : undefined}
                      max={c.isQualitative ? 5 : undefined}
                      value={formValues[c.id] ?? '0'}
                      onChange={(e) =>
                        setFormValues({ ...formValues, [c.id]: e.target.value })
                      }
                      className="px-3 py-2 rounded-xl border border-outline-strong text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
                    />
                  </label>
                ))}
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-outline">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-xl border border-outline bg-white text-navy-deep text-sm font-medium hover:bg-surface cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
                >
                  {isPending ? 'Menyimpan...' : 'Simpan Alternatif'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
