'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { Trash2, X } from 'lucide-react';
import type { Criterion, CriterionType } from '@/lib/maut/types';
import { useWorkspace } from '@/components/providers/WorkspaceProvider';
import {
  createCriterionAction,
  deleteCriterionAction,
  updateCriteriaBatchAction,
} from '@/app/actions/spk';

export function CriteriaClient() {
  const router = useRouter();
  const { criteria, setCriteria } = useWorkspace();
  const [rows, setRows] = useState<Criterion[]>(criteria);

  useEffect(() => {
    setRows(criteria);
  }, [criteria]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newUnit, setNewUnit] = useState('');
  const [newType, setNewType] = useState<CriterionType>('Benefit');
  const [newWeight, setNewWeight] = useState('2');
  const [newQualitative, setNewQualitative] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const totalRawWeight = useMemo(
    () => rows.reduce((sum, r) => sum + (Number(r.rawWeight) || 0), 0),
    [rows]
  );

  const normalizedWeights = useMemo(
    () =>
      rows.map((r) =>
        totalRawWeight > 0 ? (Number(r.rawWeight) || 0) / totalRawWeight : 0
      ),
    [rows, totalRawWeight]
  );

  const totalNormalized = normalizedWeights.reduce((a, b) => a + b, 0);

  const updateRow = (id: string, patch: Partial<Criterion>) => {
    setRows((curr) => curr.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const handleSaveAll = () => {
    if (rows.some((r) => !Number.isFinite(r.rawWeight) || r.rawWeight <= 0)) {
      setFeedback({
        type: 'error',
        text: 'Semua bobot awal harus berupa angka lebih besar dari 0.',
      });
      return;
    }

    startTransition(async () => {
      const res = await updateCriteriaBatchAction(
        rows.map((r) => ({
          id: r.id,
          name: r.name,
          type: r.type,
          unit: r.unit,
          rawWeight: Number(r.rawWeight),
          isQualitative: r.isQualitative,
        }))
      );
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: res.error ?? 'Gagal menyimpan perubahan kriteria.',
        });
      } else {
        setCriteria(rows);
        setFeedback({
          type: 'success',
          text: 'Kriteria & bobot berhasil disimpan ke Supabase. Seluruh perhitungan MAUT otomatis diperbarui.',
        });
        router.refresh();
      }
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const w = Number(newWeight);
    if (!Number.isFinite(w) || w <= 0) {
      setFeedback({ type: 'error', text: 'Bobot awal harus lebih besar dari 0.' });
      return;
    }

    startTransition(async () => {
      const res = await createCriterionAction({
        code: newCode,
        name: newName,
        unit: newUnit,
        type: newType,
        rawWeight: w,
        isQualitative: newQualitative,
      });
      if (!res.ok) {
        setFeedback({ type: 'error', text: res.error ?? 'Gagal menambah kriteria.' });
      } else {
        setShowAddModal(false);
        setFeedback({
          type: 'success',
          text: 'Kriteria baru berhasil ditambahkan.',
        });
        router.refresh();
      }
    });
  };

  const handleDelete = (c: Criterion) => {
    if (!window.confirm(`Hapus kriteria "${c.code} — ${c.name}"?`)) return;
    startTransition(async () => {
      const res = await deleteCriterionAction(c.id);
      if (!res.ok) {
        setFeedback({ type: 'error', text: res.error ?? 'Gagal menghapus kriteria.' });
      } else {
        const next = rows.filter((r) => r.id !== c.id);
        setRows(next);
        setCriteria(next);
        setFeedback({
          type: 'success',
          text: `Kriteria ${c.code} dihapus & bobot otomatis dinormalisasi ulang.`,
        });
        router.refresh();
      }
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-navy-deep tracking-tight">
            Kriteria &amp; Bobot
          </h1>
          <p className="text-sm text-ink-muted">
            Ubah bobot awal atau tipe Benefit/Cost — sistem otomatis menormalisasi
            bobot sehingga &Sigma;W<sub>j</sub> = 1.00 seperti pada Excel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setNewCode(`C${rows.length + 1}`);
              setNewName('');
              setNewUnit('Skor 1-5');
              setNewType('Benefit');
              setNewWeight('2');
              setNewQualitative(false);
              setShowAddModal(true);
            }}
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-white text-navy-deep border border-outline text-sm font-medium shadow-2xs hover:bg-surface-subtle transition-colors cursor-pointer"
          >
            Tambah Kriteria
          </button>

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={isPending}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-semibold shadow-2xs hover:bg-accent-hover transition-colors disabled:opacity-60 cursor-pointer"
          >
            {isPending ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </header>

      {feedback && (
        <div
          role="status"
          className={`rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-sm border ${
            feedback.type === 'success'
              ? 'bg-accent-tint border-accent/30 text-accent-ink'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Weight Summary Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <article className="card-elevated p-5 flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Total Bobot Awal (&Sigma;w<sub>j</sub>)
          </span>
          <p className="text-2xl font-bold text-navy-deep tabular-nums">
            {totalRawWeight}
          </p>
          <p className="text-xs text-ink-muted">
            Data baku Excel: 5 + 4 + 3 + 3 + 2 + 2 + 1 = 20
          </p>
        </article>

        <article className="card-elevated p-5 flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Total Bobot Ternormalisasi (&Sigma;W<sub>j</sub>)
          </span>
          <div className="flex items-center gap-2.5">
            <p className="text-2xl font-bold text-accent tabular-nums">
              {totalNormalized.toFixed(2)}
            </p>
            <span className="px-2.5 py-0.5 rounded-full bg-mint-bg text-mint-ink text-xs font-semibold">
              Valid
            </span>
          </div>
          <p className="text-xs text-ink-muted">
            Rumus: W<sub>j</sub> = w<sub>j</sub> / &Sigma;w<sub>k</sub>
          </p>
        </article>

        <article className="card-elevated p-5 flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Proporsi Bobot
          </span>
          <div className="w-full h-3 rounded-full bg-surface-subtle overflow-hidden flex">
            {rows.map((r, idx) => (
              <div
                key={r.id}
                title={`${r.code}: ${(normalizedWeights[idx] * 100).toFixed(1)}%`}
                style={{
                  width: `${normalizedWeights[idx] * 100}%`,
                  opacity: Math.max(0.25, 1 - idx * 0.11),
                }}
                className="h-full bg-accent border-r border-white last:border-r-0"
              />
            ))}
          </div>
          <p className="text-xs text-ink-muted">
            {rows.filter((r) => r.type === 'Benefit').length} Benefit •{' '}
            {rows.filter((r) => r.type === 'Cost').length} Cost
          </p>
        </article>
      </section>

      {/* Editable Criteria Table */}
      <article className="card-elevated overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-subtle border-b border-outline text-xs font-semibold text-navy-deep">
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3 min-w-[230px]">Nama Kriteria</th>
                <th className="px-4 py-3">Tipe</th>
                <th className="px-4 py-3 min-w-[130px]">Satuan</th>
                <th className="px-4 py-3 text-right">Bobot Awal</th>
                <th className="px-4 py-3 text-right">Bobot Ternormalisasi</th>
                <th className="px-4 py-3 text-center">Kualitatif (1–5)</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline text-sm">
              {rows.map((r, idx) => (
                <tr key={r.id} className="hover:bg-surface transition-colors">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-navy-deep">
                    {r.code}
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={r.name}
                      onChange={(e) => updateRow(r.id, { name: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-outline bg-white text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="inline-flex rounded-lg border border-outline bg-surface-subtle p-0.5">
                      {(['Benefit', 'Cost'] as CriterionType[]).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => updateRow(r.id, { type: t })}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                            r.type === t
                              ? t === 'Benefit'
                                ? 'bg-accent text-white'
                                : 'bg-navy-deep text-white'
                              : 'text-ink-muted hover:text-navy-deep'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={r.unit}
                      onChange={(e) => updateRow(r.id, { unit: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-outline bg-white text-xs focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <input
                      type="number"
                      step="any"
                      min="0.01"
                      value={r.rawWeight}
                      onChange={(e) =>
                        updateRow(r.id, { rawWeight: Number(e.target.value) })
                      }
                      className="w-20 px-2.5 py-1.5 text-right rounded-lg border border-outline-strong bg-white font-mono text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex flex-col items-end">
                      <span className="font-mono text-xs font-semibold text-accent-ink bg-accent-tint px-2.5 py-1 rounded-full tabular-nums">
                        {normalizedWeights[idx].toFixed(4)}
                      </span>
                      <span className="text-[11px] text-ink-muted tabular-nums mt-0.5">
                        {(normalizedWeights[idx] * 100).toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={r.isQualitative}
                      onChange={(e) =>
                        updateRow(r.id, { isQualitative: e.target.checked })
                      }
                      aria-label={`Kriteria kualitatif ${r.code}`}
                      className="w-4 h-4 accent-accent cursor-pointer"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(r)}
                      title="Hapus kriteria"
                      className="p-1.5 rounded-lg text-ink-muted hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      {/* Add Criterion Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-navy-deep/45 flex items-center justify-center p-4">
          <div className="bg-white border border-outline rounded-xl shadow-xl w-full max-w-lg">
            <div className="px-6 py-4 border-b border-outline flex items-center justify-between">
              <h3 className="text-lg font-semibold text-navy-deep">
                Tambah Kriteria Baru
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-ink-muted hover:bg-surface-subtle cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-3 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-navy-deep">Kode</span>
                  <input
                    type="text"
                    required
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-outline-strong text-sm font-mono"
                  />
                </label>
                <label className="flex flex-col gap-1 col-span-2">
                  <span className="text-xs font-semibold text-navy-deep">
                    Nama Kriteria
                  </span>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Contoh: Ketersediaan Parkir"
                    className="px-3 py-2 rounded-lg border border-outline-strong text-sm"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-navy-deep">Tipe</span>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as CriterionType)}
                    className="px-3 py-2 rounded-lg border border-outline-strong text-sm bg-white"
                  >
                    <option value="Benefit">Benefit</option>
                    <option value="Cost">Cost</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-navy-deep">Satuan</span>
                  <input
                    type="text"
                    required
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-outline-strong text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-navy-deep">
                    Bobot Awal
                  </span>
                  <input
                    type="number"
                    step="any"
                    min="0.01"
                    required
                    value={newWeight}
                    onChange={(e) => setNewWeight(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-outline-strong text-sm font-mono"
                  />
                </label>
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-ink-subtle">
                <input
                  type="checkbox"
                  checked={newQualitative}
                  onChange={(e) => setNewQualitative(e.target.checked)}
                  className="w-4 h-4 accent-accent"
                />
                <span>Kriteria kualitatif (sudah memakai skala skor 1–5)</span>
              </label>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-outline">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg border border-outline-strong text-sm font-medium text-navy-deep hover:bg-surface-subtle cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
                >
                  {isPending ? 'Menambah...' : 'Tambah Kriteria'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
