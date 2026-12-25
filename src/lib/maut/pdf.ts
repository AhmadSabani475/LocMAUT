import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { MautResult } from './types';
import { formatMetricValue } from './engine';

interface JsPdfWithAutoTable extends jsPDF {
  lastAutoTable?: {
    finalY: number;
  };
}

function getNextY(doc: JsPdfWithAutoTable, fallback = 30): number {
  return (doc.lastAutoTable?.finalY ?? fallback) + 8;
}

function ensureSpace(doc: JsPdfWithAutoTable, y: number, needed = 36): number {
  const pageHeight = doc.internal.pageSize.getHeight();
  if (y + needed > pageHeight - 16) {
    doc.addPage();
    return 18;
  }
  return y;
}

function drawSectionHeading(
  doc: JsPdfWithAutoTable,
  title: string,
  subtitle: string,
  y: number
): number {
  const safeY = ensureSpace(doc, y, 28);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(17, 24, 39);
  doc.text(title, 14, safeY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(107, 114, 128);
  doc.text(subtitle, 14, safeY + 4.5);

  return safeY + 8;
}

/**
 * Menghasilkan & mengunduh Laporan PDF lengkap berisi perhitungan MAUT pertahap + kesimpulan
 */
export function downloadMautPdfReport(result: MautResult): void {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  }) as JsPdfWithAutoTable;

  const pageWidth = doc.internal.pageSize.getWidth();
  const modeLabel =
    result.mode === 'raw'
      ? 'Mode Nilai Asli (Kuantitatif — Lembar1)'
      : 'Mode Konversi Skor 1–5 (Skala_1-5)';
  const dateStr = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date());

  // ── Header Laporan ─────────────────────────────────────────────────────────
  doc.setFillColor(79, 70, 229); // Indigo #4F46E5
  doc.rect(0, 0, pageWidth, 24, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(255, 255, 255);
  doc.text('LAPORAN ANALISIS SPK — LOCMAUT PURWAKARTA', 14, 10.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(224, 231, 255);
  doc.text(
    'Sistem Pendukung Keputusan Pemilihan Lokasi Cabang UMKM Menggunakan Metode MAUT',
    14,
    16.5
  );

  doc.setFontSize(8.5);
  doc.text(`${modeLabel}  |  Dicetak: ${dateStr}`, 14, 21.5);

  let y = 32;

  // ── Tahap 1: Kriteria & Normalisasi Bobot ──────────────────────────────────
  y = drawSectionHeading(
    doc,
    'Tahap 1 — Kriteria Evaluasi & Normalisasi Bobot',
    `Total bobot awal = ${result.totalRawWeight}, dinormalisasi dengan rumus Wj = wj / Sum(wk) sehingga Sum(Wj) = ${result.totalNormalizedWeight.toFixed(2)}.`,
    y
  );

  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    styles: { fontSize: 8.5, cellPadding: 2.5 },
    headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    head: [
      [
        'Kode',
        'Nama Kriteria',
        'Tipe',
        'Satuan',
        'Bobot Awal (wj)',
        'Bobot Ternormalisasi (Wj)',
        'Persentase',
      ],
    ],
    body: [
      ...result.criteria.map((c) => [
        c.code,
        c.name,
        c.type,
        c.unit,
        String(c.rawWeight),
        c.normalizedWeight.toFixed(4),
        `${(c.normalizedWeight * 100).toFixed(1)}%`,
      ]),
      [
        '',
        'TOTAL',
        '',
        '',
        String(result.totalRawWeight),
        result.totalNormalizedWeight.toFixed(2),
        '100.0%',
      ],
    ],
    didParseCell: (data) => {
      if (data.row.index === result.criteria.length) {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fillColor = [238, 242, 255];
      }
    },
  });

  // ── Tahap 2: Matriks Keputusan Awal ────────────────────────────────────────
  y = drawSectionHeading(
    doc,
    'Tahap 2 — Matriks Keputusan Alternatif (Nilai Asli)',
    'Data mentah setiap kandidat lokasi cabang UMKM pada masing-masing kriteria beserta nilai Minimum dan Maksimum.',
    getNextY(doc)
  );

  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    styles: { fontSize: 8, cellPadding: 2.2 },
    headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    head: [
      [
        'Kode',
        'Alternatif Lokasi',
        ...result.criteria.map((c) => `${c.code} (${c.unit})`),
      ],
    ],
    body: [
      ...result.rows.map((r) => [
        r.code,
        r.name,
        ...result.criteria.map((c) =>
          formatMetricValue(c.code, r.rawValues[c.id] ?? 0)
        ),
      ]),
      [
        '',
        'Nilai Minimum (Min)',
        ...result.criteria.map((c) => formatMetricValue(c.code, c.rawMin)),
      ],
      [
        '',
        'Nilai Maksimum (Max)',
        ...result.criteria.map((c) => formatMetricValue(c.code, c.rawMax)),
      ],
    ],
    didParseCell: (data) => {
      if (data.row.index >= result.rows.length) {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fillColor = [241, 245, 249];
      }
    },
  });

  // ── Tahap 2B (Khusus Mode Skor 1-5): Matriks Konversi Skor 1-5 ─────────────
  if (result.mode === 'scale5') {
    y = drawSectionHeading(
      doc,
      'Tahap 2B — Matriks Konversi Skor 1–5 (Interval Kuantitatif + Rubrik C7)',
      'Kriteria kuantitatif dikonversi ke 5 kelas interval sama lebar (Cost dibalik agar Skor 5 = terbaik); C7 menggunakan rubrik kualitatif 1–5.',
      getNextY(doc)
    );

    autoTable(doc, {
      startY: y,
      margin: { left: 14, right: 14 },
      styles: { fontSize: 8, cellPadding: 2.2 },
      headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      head: [
        ['Kode', 'Alternatif Lokasi', ...result.criteria.map((c) => c.code)],
      ],
      body: [
        ...result.rows.map((r) => [
          r.code,
          r.name,
          ...result.criteria.map((c) => String(r.scaleValues[c.id] ?? 0)),
        ]),
        [
          '',
          'Nilai Minimum (Skor 1–5)',
          ...result.criteria.map((c) => String(c.scaleMin)),
        ],
        [
          '',
          'Nilai Maksimum (Skor 1–5)',
          ...result.criteria.map((c) => String(c.scaleMax)),
        ],
      ],
      didParseCell: (data) => {
        if (data.row.index >= result.rows.length) {
          data.cell.styles.fontStyle = 'bold';
          data.cell.styles.fillColor = [241, 245, 249];
        }
      },
    });
  }

  // ── Tahap 3: Normalisasi Utilitas Marginal (Uij) ───────────────────────────
  y = drawSectionHeading(
    doc,
    'Tahap 3 — Matriks Normalisasi Utilitas Marginal U(x) (Skala 0–1)',
    result.mode === 'raw'
      ? 'Benefit: (x - min) / (max - min)  |  Cost: (max - x) / (max - min)  |  Jika min = max maka 0.'
      : 'Pada Mode Skor 1–5, seluruh kriteria diproses sebagai Benefit: (s - min) / (max - min).',
    getNextY(doc)
  );

  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    styles: { fontSize: 8, cellPadding: 2.2 },
    headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    head: [
      [
        'Kode',
        'Alternatif Lokasi',
        ...result.criteria.map(
          (c) => `${c.code} (${result.mode === 'scale5' ? 'Benefit' : c.type})`
        ),
      ],
    ],
    body: result.rows.map((r) => [
      r.code,
      r.name,
      ...result.criteria.map((c) => (r.utilities[c.id] ?? 0).toFixed(4)),
    ]),
  });

  // ── Tahap 4: Kontribusi Berbobot (Wj x Uij) & Total V(x) ───────────────────
  y = drawSectionHeading(
    doc,
    'Tahap 4 — Matriks Kontribusi Berbobot (Wj x Uij) & Nilai Evaluasi Total V(x)',
    'Setiap nilai utilitas marginal dikalikan dengan bobot ternormalisasi lalu dijumlahkan: V(Ai) = Sum(Wj * Uij).',
    getNextY(doc)
  );

  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    styles: { fontSize: 8, cellPadding: 2.2 },
    headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    head: [
      [
        'Kode',
        'Alternatif Lokasi',
        ...result.criteria.map((c) => `W.${c.code} (${c.normalizedWeight.toFixed(2)})`),
        'Total V(x)',
      ],
    ],
    body: result.rows.map((r) => [
      r.code,
      r.name,
      ...result.criteria.map((c) => (r.weightedUtilities[c.id] ?? 0).toFixed(4)),
      r.totalScore.toFixed(4),
    ]),
    didParseCell: (data) => {
      if (data.column.index === result.criteria.length + 2 && data.section === 'body') {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.textColor = [67, 56, 202];
      }
    },
  });

  // ── Tahap 5: Hasil Pemeringkatan Akhir ─────────────────────────────────────
  y = drawSectionHeading(
    doc,
    'Tahap 5 — Hasil Pemeringkatan Lokasi Cabang UMKM',
    'Diurutkan dari nilai utilitas total V(x) tertinggi hingga terendah.',
    getNextY(doc)
  );

  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    styles: { fontSize: 8.5, cellPadding: 2.5 },
    headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    head: [['Peringkat', 'Kode', 'Nama Kawasan', 'Nilai Evaluasi Total V(x)', 'Status']],
    body: result.ranked.map((r) => [
      `#${r.rank}`,
      r.code,
      r.name,
      r.totalScore.toFixed(4),
      r.rank === 1
        ? 'Rekomendasi Terbaik'
        : r.rank === 2
          ? 'Alternatif Cadangan'
          : 'Alternatif Lainnya',
    ]),
    didParseCell: (data) => {
      if (data.section === 'body' && data.row.index === 0) {
        data.cell.styles.fillColor = [236, 253, 245];
        data.cell.styles.textColor = [5, 150, 105];
        data.cell.styles.fontStyle = 'bold';
      }
    },
  });

  // ── Tahap 6: Kesimpulan & Rekomendasi ──────────────────────────────────────
  y = drawSectionHeading(
    doc,
    'Tahap 6 — Kesimpulan & Rekomendasi Keputusan',
    'Ringkasan keputusan akhir berdasarkan perhitungan metode MAUT.',
    getNextY(doc)
  );

  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    styles: { fontSize: 8.5, cellPadding: 2.8 },
    columnStyles: {
      0: { cellWidth: 62, fontStyle: 'bold', fillColor: [248, 250, 252] },
    },
    body: [
      [
        'Rekomendasi Terbaik (#1)',
        result.best
          ? `${result.best.name} (${result.best.code}) — V(x) = ${result.best.totalScore.toFixed(4)}`
          : '-',
      ],
      [
        'Alternatif Cadangan (#2)',
        result.runnerUp
          ? `${result.runnerUp.name} (${result.runnerUp.code}) — V(x) = ${result.runnerUp.totalScore.toFixed(4)}`
          : '-',
      ],
      ['Selisih Skor (#1 vs #2)', `+${result.marginTopTwo.toFixed(4)} poin`],
      [
        'Peringkat Terendah',
        result.worst
          ? `${result.worst.name} (${result.worst.code}) — V(x) = ${result.worst.totalScore.toFixed(4)}`
          : '-',
      ],
      ['Ringkasan Kesimpulan', result.summaryText],
    ],
  });

  // ── Footer Nomor Halaman ───────────────────────────────────────────────────
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    const pageH = doc.internal.pageSize.getHeight();
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text('LocMAUT Purwakarta — Laporan SPK Metode MAUT', 14, pageH - 8);
    doc.text(
      `Halaman ${i} dari ${totalPages}`,
      pageWidth - 14,
      pageH - 8,
      { align: 'right' }
    );
  }

  const filename = `laporan-spk-maut-purwakarta-${result.mode}-${new Date()
    .toISOString()
    .slice(0, 10)}.pdf`;
  doc.save(filename);
}
