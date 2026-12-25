export type CriterionType = 'Benefit' | 'Cost';

export type CalculationMode = 'raw' | 'scale5';

export interface Criterion {
  id: string;
  code: string;
  name: string;
  type: CriterionType;
  unit: string;
  rawWeight: number;
  isQualitative: boolean;
  sortOrder: number;
}

export interface Alternative {
  id: string;
  code: string;
  name: string;
  sortOrder: number;
  /** Map from criterion.id -> numeric value */
  values: Record<string, number>;
}

export interface NormalizedCriterion extends Criterion {
  normalizedWeight: number;
  rawMin: number;
  rawMax: number;
  intervalWidth: number;
  intervalRanges: [string, string, string, string, string];
  scaleMin: number;
  scaleMax: number;
}

export interface AlternativeCalculation {
  alternativeId: string;
  code: string;
  name: string;
  sortOrder: number;
  /** Original raw input values keyed by criterionId */
  rawValues: Record<string, number>;
  /** Converted 1-5 scores keyed by criterionId */
  scaleValues: Record<string, number>;
  /** Marginal utility Uij (0..1) keyed by criterionId for active mode */
  utilities: Record<string, number>;
  /** Weighted contribution Wj * Uij keyed by criterionId for active mode */
  weightedUtilities: Record<string, number>;
  /** Total MAUT evaluation score V(x) */
  totalScore: number;
  /** Competition rank (1 = best) */
  rank: number;
}

export interface MautResult {
  mode: CalculationMode;
  totalRawWeight: number;
  totalNormalizedWeight: number;
  criteria: NormalizedCriterion[];
  /** Preserves original alternative order (A1..An) for matrix tables */
  rows: AlternativeCalculation[];
  /** Sorted by rank ascending (best first) for ranking table & charts */
  ranked: AlternativeCalculation[];
  best: AlternativeCalculation | null;
  runnerUp: AlternativeCalculation | null;
  worst: AlternativeCalculation | null;
  marginTopTwo: number;
  summaryText: string;
}

export interface RubricItem {
  score: number;
  category: string;
  indicator: string;
}
