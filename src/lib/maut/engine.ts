import type {
  Alternative,
  AlternativeCalculation,
  CalculationMode,
  Criterion,
  CriterionType,
  MautResult,
  NormalizedCriterion,
} from './types';

function formatCompact(n: number): string {
  const rounded = Math.round(n * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

/**
 * Normalisasi utilitas marginal MAUT (0..1)
 * Mengikuti rumus Excel: IF(min=max, 0, IF(Benefit, (x-min)/(max-min), (max-x)/(max-min)))
 */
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

/**
 * Konversi nilai kuantitatif ke Skor 1-5 sesuai rumus Excel sheet Skala_1-5
 */
export function convertToScale5(
  value: number,
  min: number,
  max: number,
  type: CriterionType,
  isQualitative: boolean
): number {
  if (isQualitative) {
    return value;
  }
  if (max === min) {
    return 3;
  }
  const width = (max - min) / 5;
  const bucket = Math.min(
    5,
    Math.max(1, Math.floor((value - min - 1e-9) / width) + 1)
  );
  return type === 'Benefit' ? bucket : 6 - bucket;
}

/**
 * Membangun label rentang Skor 1..5 persis seperti tabel Rincian Rentang Skor 1-5 di Excel
 */
export function buildIntervalRanges(
  min: number,
  max: number,
  type: CriterionType
): [string, string, string, string, string] {
  if (max === min) {
    return ['-', '-', formatCompact(min), '-', '-'];
  }

  const width = (max - min) / 5;
  const isDiscrete5 = Math.abs(max - min - 4) < 1e-9;

  const makeSlot = (score: number): string => {
    if (type === 'Benefit') {
      if (isDiscrete5) return formatCompact(min + (score - 1));
      if (score === 1) return `${formatCompact(min)} - ${formatCompact(min + width)}`;
      if (score === 5) return `> ${formatCompact(min + 4 * width)} - ${formatCompact(max)}`;
      return `> ${formatCompact(min + (score - 1) * width)} - ${formatCompact(min + score * width)}`;
    } else {
      if (isDiscrete5) return formatCompact(min + (5 - score));
      if (score === 1) return `> ${formatCompact(min + 4 * width)} - ${formatCompact(max)}`;
      if (score === 5) return `${formatCompact(min)} - ${formatCompact(min + width)}`;
      const lowIdx = 5 - score;
      const highIdx = 6 - score;
      return `> ${formatCompact(min + lowIdx * width)} - ${formatCompact(min + highIdx * width)}`;
    }
  };

  return [makeSlot(1), makeSlot(2), makeSlot(3), makeSlot(4), makeSlot(5)];
}

/**
 * Menghitung seluruh tahapan MAUT untuk Mode Nilai Asli ('raw') atau Mode Skor 1-5 ('scale5')
 */
export function calculateMaut(
  criteriaInput: Criterion[],
  alternativesInput: Alternative[],
  mode: CalculationMode = 'raw'
): MautResult {
  const sortedCriteria = [...criteriaInput].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.code.localeCompare(b.code)
  );
  const sortedAlternatives = [...alternativesInput].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.code.localeCompare(b.code)
  );

  const totalRawWeight = sortedCriteria.reduce(
    (acc, c) => acc + Number(c.rawWeight || 0),
    0
  );

  // Step 1: Compute raw min/max & normalized weights per criterion
  const rawStats = new Map<string, { min: number; max: number }>();
  for (const c of sortedCriteria) {
    const vals = sortedAlternatives.map((a) => Number(a.values[c.id] ?? 0));
    const min = vals.length > 0 ? Math.min(...vals) : 0;
    const max = vals.length > 0 ? Math.max(...vals) : 0;
    rawStats.set(c.id, { min, max });
  }

  // Step 2: Convert every alternative value to 1-5 scale
  const scaleValuesByAlt = new Map<string, Record<string, number>>();
  for (const alt of sortedAlternatives) {
    const scaled: Record<string, number> = {};
    for (const c of sortedCriteria) {
      const { min, max } = rawStats.get(c.id)!;
      const rawVal = Number(alt.values[c.id] ?? 0);
      scaled[c.id] = convertToScale5(rawVal, min, max, c.type, c.isQualitative);
    }
    scaleValuesByAlt.set(alt.id, scaled);
  }

  // Step 3: Compute scale min/max per criterion
  const scaleStats = new Map<string, { min: number; max: number }>();
  for (const c of sortedCriteria) {
    const vals = sortedAlternatives.map(
      (a) => scaleValuesByAlt.get(a.id)?.[c.id] ?? 0
    );
    const min = vals.length > 0 ? Math.min(...vals) : 0;
    const max = vals.length > 0 ? Math.max(...vals) : 0;
    scaleStats.set(c.id, { min, max });
  }

  // Build normalized criteria metadata
  const criteria: NormalizedCriterion[] = sortedCriteria.map((c) => {
    const raw = rawStats.get(c.id)!;
    const scale = scaleStats.get(c.id)!;
    const normalizedWeight =
      totalRawWeight > 0 ? Number(c.rawWeight) / totalRawWeight : 0;
    return {
      ...c,
      normalizedWeight,
      rawMin: raw.min,
      rawMax: raw.max,
      intervalWidth: (raw.max - raw.min) / 5,
      intervalRanges: buildIntervalRanges(raw.min, raw.max, c.type),
      scaleMin: scale.min,
      scaleMax: scale.max,
    };
  });

  const totalNormalizedWeight = criteria.reduce(
    (acc, c) => acc + c.normalizedWeight,
    0
  );

  // Step 4: Compute utilities, weighted contributions, and total score V(x)
  const rowsWithoutRank: Omit<AlternativeCalculation, 'rank'>[] =
    sortedAlternatives.map((alt) => {
      const rawValues: Record<string, number> = {};
      const scaleValues = scaleValuesByAlt.get(alt.id) ?? {};
      const utilities: Record<string, number> = {};
      const weightedUtilities: Record<string, number> = {};
      let totalScore = 0;

      for (const c of criteria) {
        const rawVal = Number(alt.values[c.id] ?? 0);
        rawValues[c.id] = rawVal;

        const u =
          mode === 'raw'
            ? normalizeUtility(rawVal, c.rawMin, c.rawMax, c.type)
            : normalizeUtility(
                scaleValues[c.id] ?? 0,
                c.scaleMin,
                c.scaleMax,
                'Benefit'
              );

        const wu = u * c.normalizedWeight;
        utilities[c.id] = u;
        weightedUtilities[c.id] = wu;
        totalScore += wu;
      }

      return {
        alternativeId: alt.id,
        code: alt.code,
        name: alt.name,
        sortOrder: alt.sortOrder,
        rawValues,
        scaleValues,
        utilities,
        weightedUtilities,
        totalScore,
      };
    });

  // Step 5: Compute Excel-equivalent RANK(score, allScores, 0)
  const rows: AlternativeCalculation[] = rowsWithoutRank.map((row) => {
    const higherCount = rowsWithoutRank.filter(
      (other) => other.totalScore > row.totalScore + 1e-12
    ).length;
    return {
      ...row,
      rank: higherCount + 1,
    };
  });

  const ranked = [...rows].sort(
    (a, b) =>
      b.totalScore - a.totalScore ||
      a.sortOrder - b.sortOrder ||
      a.code.localeCompare(b.code)
  );

  const best = ranked[0] ?? null;
  const runnerUp = ranked[1] ?? null;
  const worst = ranked.length > 0 ? ranked[ranked.length - 1] : null;
  const marginTopTwo =
    best && runnerUp ? best.totalScore - runnerUp.totalScore : 0;

  const modeLabel = mode === 'scale5' ? ' (Mode Skor 1-5)' : '';
  const summaryText =
    best && runnerUp
      ? `Berdasarkan metode MAUT${modeLabel} terhadap ${rows.length} alternatif dan ${criteria.length} kriteria, lokasi paling direkomendasikan adalah ${best.name} dengan V(x) = ${best.totalScore.toFixed(4)} (Peringkat 1), unggul ${marginTopTwo.toFixed(4)} poin dari Peringkat 2 (${runnerUp.name}).`
      : best
        ? `Berdasarkan metode MAUT${modeLabel}, lokasi direkomendasikan adalah ${best.name} dengan V(x) = ${best.totalScore.toFixed(4)}.`
        : 'Belum ada alternatif lokasi untuk dievaluasi.';

  return {
    mode,
    totalRawWeight,
    totalNormalizedWeight,
    criteria,
    rows,
    ranked,
    best,
    runnerUp,
    worst,
    marginTopTwo,
    summaryText,
  };
}

export function formatMetricValue(code: string, value: number): string {
  if (code === 'C1' || code === 'C2') {
    return Number(value).toLocaleString('id-ID');
  }
  if (code === 'C5') {
    return Number(value).toFixed(1);
  }
  return Number.isInteger(value) ? String(value) : Number(value).toFixed(2);
}
