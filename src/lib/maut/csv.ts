import type { MautResult } from './types';

const FORMULA_PREFIX = /^[=+\-@\t\r]/;

/**
 * Neutralizes CSV/Excel formula injection (OWASP) and properly quotes CSV cells.
 */
export function escapeCsvCell(value: string | number): string {
  let str = String(value);
  if (typeof value === 'string' && FORMULA_PREFIX.test(str)) {
    str = `'${str}`;
  }
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Menghasilkan string CSV (dengan UTF-8 BOM agar rapi saat dibuka di Microsoft Excel)
 */
export function buildRankingCsv(result: MautResult): string {
  const lines: string[] = [];

  const modeTitle =
    result.mode === 'raw' ? 'Mode Nilai Asli (Lembar1)' : 'Mode Skor 1-5 (Skala_1-5)';
  lines.push(escapeCsvCell(`LocMAUT Purwakarta — Hasil Evaluasi MAUT (${modeTitle})`));
  lines.push('');

  const headers = [
    'Peringkat',
    'Kode',
    'Nama Kawasan',
    ...result.criteria.map((c) => `${c.code} ${c.name} (${c.type})`),
    ...result.criteria.map((c) => `U_${c.code}`),
    ...result.criteria.map((c) => `W_${c.code}*U_${c.code}`),
    'Nilai Evaluasi Total V(x)',
  ];
  lines.push(headers.map(escapeCsvCell).join(','));

  for (const row of result.ranked) {
    const cells: (string | number)[] = [
      row.rank,
      row.code,
      row.name,
      ...result.criteria.map((c) =>
        result.mode === 'raw' ? row.rawValues[c.id] : row.scaleValues[c.id]
      ),
      ...result.criteria.map((c) => (row.utilities[c.id] ?? 0).toFixed(4)),
      ...result.criteria.map((c) => (row.weightedUtilities[c.id] ?? 0).toFixed(4)),
      row.totalScore.toFixed(4),
    ];
    lines.push(cells.map(escapeCsvCell).join(','));
  }

  lines.push('');
  lines.push([escapeCsvCell('Kesimpulan'), escapeCsvCell(result.summaryText)].join(','));

  return `\uFEFF${lines.join('\r\n')}`;
}
