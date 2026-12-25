import { describe, expect, it } from 'vitest';
import { calculateMaut, convertToScale5, normalizeUtility } from '@/lib/maut/engine';
import { escapeCsvCell } from '@/lib/maut/csv';
import { SEED_ALTERNATIVES, SEED_CRITERIA } from '@/lib/maut/seed-data';
import type { Alternative, Criterion } from '@/lib/maut/types';

function makeSeedFixtures(): { criteria: Criterion[]; alternatives: Alternative[] } {
  const criteria: Criterion[] = SEED_CRITERIA.map((c) => ({
    id: c.code,
    code: c.code,
    name: c.name,
    type: c.type,
    unit: c.unit,
    rawWeight: c.rawWeight,
    isQualitative: c.isQualitative,
    sortOrder: c.sortOrder,
  }));

  const alternatives: Alternative[] = SEED_ALTERNATIVES.map((a) => ({
    id: a.code,
    code: a.code,
    name: a.name,
    sortOrder: a.sortOrder,
    values: { ...a.scores },
  }));

  return { criteria, alternatives };
}

describe('MAUT Engine — Paritas 100% dengan spk_maut_purwakarta.xlsx', () => {
  it('menormalisasi bobot awal [5,4,3,3,2,2,1] menjadi total 1.00', () => {
    const { criteria, alternatives } = makeSeedFixtures();
    const res = calculateMaut(criteria, alternatives, 'raw');

    expect(res.totalRawWeight).toBe(20);
    expect(res.totalNormalizedWeight).toBeCloseTo(1.0, 10);
    expect(res.criteria.map((c) => c.normalizedWeight)).toEqual([
      0.25, 0.2, 0.15, 0.15, 0.1, 0.1, 0.05,
    ]);
  });

  it('Mode Nilai Asli (Lembar1) menghasilkan skor & peringkat persis seperti Excel', () => {
    const { criteria, alternatives } = makeSeedFixtures();
    const res = calculateMaut(criteria, alternatives, 'raw');

    const byCode = Object.fromEntries(res.rows.map((r) => [r.code, r]));

    // Verifikasi presisi hingga 4 desimal sesuai Lembar1
    expect(byCode.A5.totalScore).toBeCloseTo(0.708125942684766, 6);
    expect(byCode.A5.rank).toBe(1);

    expect(byCode.A3.totalScore).toBeCloseTo(0.6625, 6);
    expect(byCode.A3.rank).toBe(2);

    expect(byCode.A1.totalScore).toBeCloseTo(0.590610859728507, 6);
    expect(byCode.A1.rank).toBe(3);

    expect(byCode.A2.totalScore).toBeCloseTo(0.521530920060332, 6);
    expect(byCode.A2.rank).toBe(4);

    expect(byCode.A4.totalScore).toBeCloseTo(0.425, 6);
    expect(byCode.A4.rank).toBe(5);

    expect(res.best?.code).toBe('A5');
    expect(res.runnerUp?.code).toBe('A3');
    expect(res.marginTopTwo).toBeCloseTo(0.0456, 4);
  });

  it('Mode Skor 1-5 (Skala_1-5) menghasilkan konversi skor, skor V(x), & peringkat persis seperti Excel', () => {
    const { criteria, alternatives } = makeSeedFixtures();
    const res = calculateMaut(criteria, alternatives, 'scale5');

    const byCode = Object.fromEntries(res.rows.map((r) => [r.code, r]));

    // Cek matriks konversi Skor 1-5 (C1..C7) sesuai Excel Skala_1-5 baris 29-33
    expect(Object.values(byCode.A1.scaleValues)).toEqual([4, 4, 1, 4, 5, 3, 4]);
    expect(Object.values(byCode.A2.scaleValues)).toEqual([3, 2, 3, 3, 3, 4, 5]);
    expect(Object.values(byCode.A3.scaleValues)).toEqual([5, 5, 4, 1, 5, 1, 3]);
    expect(Object.values(byCode.A4.scaleValues)).toEqual([1, 1, 5, 5, 1, 5, 4]);
    expect(Object.values(byCode.A5.scaleValues)).toEqual([5, 4, 2, 4, 5, 5, 5]);

    // Cek skor V(x) & peringkat sesuai Excel Skala_1-5 baris 48-52
    expect(byCode.A5.totalScore).toBeCloseTo(0.8, 6);
    expect(byCode.A5.rank).toBe(1);

    expect(byCode.A3.totalScore).toBeCloseTo(0.6625, 6);
    expect(byCode.A3.rank).toBe(2);

    expect(byCode.A1.totalScore).toBeCloseTo(0.625, 6);
    expect(byCode.A1.rank).toBe(3);

    expect(byCode.A2.totalScore).toBeCloseTo(0.5, 6);
    expect(byCode.A2.rank).toBe(4);

    expect(byCode.A4.totalScore).toBeCloseTo(0.425, 6);
    expect(byCode.A4.rank).toBe(5);

    expect(res.marginTopTwo).toBeCloseTo(0.1375, 4);
  });

  it('menangani edge case min === max dengan utilitas 0 dan skor interval 3', () => {
    expect(normalizeUtility(100, 100, 100, 'Benefit')).toBe(0);
    expect(normalizeUtility(100, 100, 100, 'Cost')).toBe(0);
    expect(convertToScale5(100, 100, 100, 'Benefit', false)).toBe(3);
  });

  it('perubahan bobot kriteria mengubah hasil peringkat secara dinamis', () => {
    const { criteria, alternatives } = makeSeedFixtures();
    // Jika C3 (Biaya Sewa - Cost) diberi bobot dominan, A4 (sewa termurah 45jt) harus naik ke #1
    const modified = criteria.map((c) =>
      c.code === 'C3' ? { ...c, rawWeight: 100 } : { ...c, rawWeight: 1 }
    );
    const res = calculateMaut(modified, alternatives, 'raw');
    expect(res.best?.code).toBe('A4');
  });

  it('aman saat daftar alternatif kosong tanpa crash', () => {
    const { criteria } = makeSeedFixtures();
    const res = calculateMaut(criteria, [], 'raw');
    expect(res.rows).toEqual([]);
    expect(res.ranked).toEqual([]);
    expect(res.best).toBeNull();
    expect(res.marginTopTwo).toBe(0);
  });

  it('menetralkan CSV formula injection (=, +, -, @) pada ekspor CSV', () => {
    expect(escapeCsvCell('=SUM(A1:A5)')).toBe("'=SUM(A1:A5)");
    expect(escapeCsvCell('+cmd|/C calc')).toBe("'+cmd|/C calc");
    expect(escapeCsvCell('-2+3')).toBe("'-2+3");
    expect(escapeCsvCell('@evil')).toBe("'@evil");
    expect(escapeCsvCell('Normal, Text')).toBe('"Normal, Text"');
  });
});
