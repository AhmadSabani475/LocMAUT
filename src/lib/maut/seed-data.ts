import type { CriterionType, RubricItem } from './types';

export interface SeedCriterion {
  code: string;
  name: string;
  type: CriterionType;
  unit: string;
  rawWeight: number;
  isQualitative: boolean;
  sortOrder: number;
}

export interface SeedAlternative {
  code: string;
  name: string;
  sortOrder: number;
  /** Keyed by criterion code (C1..C7) */
  scores: Record<string, number>;
}

/**
 * Data baku 7 kriteria persis dari spk_maut_purwakarta.xlsx (Lembar1)
 */
export const SEED_CRITERIA: SeedCriterion[] = [
  {
    code: 'C1',
    name: 'Potensi Pasar & Keramaian',
    type: 'Benefit',
    unit: 'Jiwa/km²',
    rawWeight: 5,
    isQualitative: false,
    sortOrder: 1,
  },
  {
    code: 'C2',
    name: 'Aksesibilitas & Lalu Lintas',
    type: 'Benefit',
    unit: 'Kend/jam',
    rawWeight: 4,
    isQualitative: false,
    sortOrder: 2,
  },
  {
    code: 'C3',
    name: 'Biaya Sewa & Operasional',
    type: 'Cost',
    unit: 'Juta/thn',
    rawWeight: 3,
    isQualitative: false,
    sortOrder: 3,
  },
  {
    code: 'C4',
    name: 'Kelayakan, Luas & Fasilitas',
    type: 'Benefit',
    unit: 'm²',
    rawWeight: 3,
    isQualitative: false,
    sortOrder: 4,
  },
  {
    code: 'C5',
    name: 'Kedekatan Fasilitas Umum',
    type: 'Cost',
    unit: 'km',
    rawWeight: 2,
    isQualitative: false,
    sortOrder: 5,
  },
  {
    code: 'C6',
    name: 'Jumlah Kompetitor',
    type: 'Cost',
    unit: 'Unit',
    rawWeight: 2,
    isQualitative: false,
    sortOrder: 6,
  },
  {
    code: 'C7',
    name: 'Keamanan & Risiko Lingkungan',
    type: 'Benefit',
    unit: 'Skor 1-5',
    rawWeight: 1,
    isQualitative: true,
    sortOrder: 7,
  },
];

/**
 * Data baku 5 alternatif kawasan komersial Purwakarta persis dari spk_maut_purwakarta.xlsx (Lembar1)
 */
export const SEED_ALTERNATIVES: SeedAlternative[] = [
  {
    code: 'A1',
    name: 'Kawasan Jl. Veteran (Ciseureh)',
    sortOrder: 1,
    scores: { C1: 4200, C2: 1450, C3: 85, C4: 160, C5: 0.5, C6: 4, C7: 4 },
  },
  {
    code: 'A2',
    name: 'Kawasan Jl. RE Martadinata (Nagri Tengah)',
    sortOrder: 2,
    scores: { C1: 3800, C2: 1200, C3: 65, C4: 140, C5: 0.8, C6: 3, C7: 5 },
  },
  {
    code: 'A3',
    name: 'Kawasan Jl. Ibrahim Singadilaga (Nagri Kaler)',
    sortOrder: 3,
    scores: { C1: 4800, C2: 1600, C3: 55, C4: 90, C5: 0.3, C6: 6, C7: 3 },
  },
  {
    code: 'A4',
    name: 'Kawasan Jl. Raya Bungursari',
    sortOrder: 4,
    scores: { C1: 3100, C2: 950, C3: 45, C4: 180, C5: 1.5, C6: 2, C7: 4 },
  },
  {
    code: 'A5',
    name: 'Kawasan Jl. Raya Sadang (Ciwareng)',
    sortOrder: 5,
    scores: { C1: 4500, C2: 1350, C3: 75, C4: 150, C5: 0.4, C6: 2, C7: 5 },
  },
];

/**
 * Rubrik Penilaian Skala 1-5 Kriteria Kualitatif (C7) dari spk_maut_purwakarta.xlsx (Skala_1-5)
 */
export const QUALITATIVE_RUBRIC_C7: RubricItem[] = [
  {
    score: 5,
    category: 'Sangat Bagus',
    indicator:
      'Lingkungan sangat aman (tersedia pengamanan/CCTV, minim kriminalitas) dan bebas banjir.',
  },
  {
    score: 4,
    category: 'Bagus',
    indicator: 'Lingkungan aman dan tidak pernah mengalami banjir.',
  },
  {
    score: 3,
    category: 'Sedang',
    indicator:
      'Keamanan cukup terjaga, sesekali terjadi genangan air ringan saat hujan deras.',
  },
  {
    score: 2,
    category: 'Buruk',
    indicator: 'Lingkungan kurang aman atau cukup sering tergenang banjir.',
  },
  {
    score: 1,
    category: 'Sangat Buruk',
    indicator: 'Lingkungan rawan gangguan keamanan dan sering terdampak banjir.',
  },
];
