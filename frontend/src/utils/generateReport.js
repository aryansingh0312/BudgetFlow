import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// ── Palette ────────────────────────────────────────────────────────────────────
const C = {
  black:     [10,  10,  20],
  dark:      [18,  18,  32],
  card:      [28,  28,  48],
  accent:    [99,  102, 241],  // indigo-500
  purple:    [139, 92,  246],  // violet-500
  emerald:   [16,  185, 129],
  rose:      [244, 63,  94],
  amber:     [245, 158, 11],
  white:     [255, 255, 255],
  gray100:   [243, 244, 246],
  gray300:   [209, 213, 219],
  gray400:   [156, 163, 175],
  gray500:   [107, 114, 128],
  gray600:   [75,  85,  99],
  gray700:   [55,  65,  81],
  gray800:   [31,  41,  55],
  gray900:   [17,  24,  39],
};

// Simple ASCII-safe number formatter for jsPDF (Helvetica can't render ₹ / Unicode)
const fmt = (n) => {
  const abs = Math.abs(n ?? 0);
  const parts = abs.toFixed(2).split('.');
  // Add commas (Indian style: last 3 then groups of 2)
  let intPart = parts[0];
  if (intPart.length > 3) {
    const last3 = intPart.slice(-3);
    const rest  = intPart.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    intPart = rest + ',' + last3;
  }
  return (n < 0 ? '-' : '') + 'Rs.' + intPart + '.' + parts[1];
};

// Draw a filled rounded rectangle (approximated via rect since jsPDF doesn't natively support border-radius)
const fillRect = (doc, x, y, w, h, color, radius = 0) => {
  doc.setFillColor(...color);
  if (radius > 0) {
    doc.roundedRect(x, y, w, h, radius, radius, 'F');
  } else {
    doc.rect(x, y, w, h, 'F');
  }
};

// Draw a horizontal gradient-like bar using overlapping fills
const gradientBar = (doc, x, y, w, h) => {
  for (let i = 0; i < w; i++) {
    const t = i / w;
    const r = Math.round(C.accent[0] + t * (C.purple[0] - C.accent[0]));
    const g = Math.round(C.accent[1] + t * (C.purple[1] - C.accent[1]));
    const b = Math.round(C.accent[2] + t * (C.purple[2] - C.accent[2]));
    doc.setFillColor(r, g, b);
    doc.rect(x + i, y, 1.5, h, 'F');
  }
};

/**
 * Generate and download a monthly financial report PDF.
 *
 * @param {Object} opts
 * @param {Array}  opts.transactions  — full transaction list
 * @param {Object} opts.summary       — { totalIncome, totalExpense, balance, expenseByCategory }
 * @param {Object} opts.budget        — current budget object (may be null)
 * @param {string} opts.userName      — user's display name
 * @param {number} opts.month         — 1-12 (default: current)
 * @param {number} opts.year          — e.g. 2026 (default: current)
 */
export const generateReport = ({ transactions, summary, budget, userName, month, year }) => {
  const now = new Date();
  const reportMonth = month ?? now.getMonth() + 1;
  const reportYear  = year  ?? now.getFullYear();

  const monthName = new Date(reportYear, reportMonth - 1).toLocaleString('default', { month: 'long' });
  const periodLabel = `${monthName} ${reportYear}`;
  const generatedAt = now.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  // ── Filter transactions for the selected month ─────────────────────────────
  const monthTx = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() + 1 === reportMonth && d.getFullYear() === reportYear;
  });

  const income   = monthTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expenses = monthTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const savings  = income - expenses;
  const savingsRate = income > 0 ? Math.round((savings / income) * 100) : 0;

  // Category breakdown
  const byCategory = {};
  monthTx.filter(t => t.type === 'expense').forEach(t => {
    byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
  });
  const categoryRows = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, amt]) => [cat, fmt(amt), `${expenses > 0 ? Math.round((amt / expenses) * 100) : 0}%`]);

  // Transaction rows
  const txRows = monthTx
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 30)
    .map(t => [
      new Date(t.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      t.category,
      t.note || '—',
      t.type === 'income' ? '+' : '-',
      `${fmt(t.amount)}`,
    ]);

  // ── Create PDF ──────────────────────────────────────────────────────────────
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const PW = doc.internal.pageSize.getWidth();   // 210
  const PH = doc.internal.pageSize.getHeight();  // 297
  const margin = 14;
  const contentW = PW - margin * 2;

  // ── Page 1: Cover / header ──────────────────────────────────────────────────
  // Dark background
  fillRect(doc, 0, 0, PW, PH, C.dark);

  // Gradient hero strip
  gradientBar(doc, 0, 0, PW, 52);

  // App name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...C.white);
  doc.text('BudgetFlow', margin, 22);

  // Subtitle
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(200, 200, 230);
  doc.text('Monthly Financial Report', margin, 30);

  // Period pill
  fillRect(doc, margin, 36, 48, 9, [99, 102, 241, 40], 4);
  doc.setFontSize(8);
  doc.setTextColor(...C.white);
  doc.text(periodLabel, margin + 4, 41.5);

  // User + date (right-aligned)
  doc.setFontSize(8);
  doc.setTextColor(200, 200, 230);
  doc.text(`Prepared for: ${userName}`, PW - margin, 22, { align: 'right' });
  doc.text(`Generated: ${generatedAt}`, PW - margin, 28, { align: 'right' });

  let y = 62;

  // ── Summary section label ───────────────────────────────────────────────────
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...C.white);
  doc.text('Financial Summary', margin, y);
  y += 7;

  // ── 3 stat cards ───────────────────────────────────────────────────────────
  const cardW = (contentW - 8) / 3;
  const cards = [
    { label: 'Total Income',   value: fmt(income),             color: C.emerald },
    { label: 'Total Expenses', value: fmt(expenses),            color: C.rose    },
    { label: 'Net Savings',    value: fmt(savings),             color: savings >= 0 ? C.accent : C.rose },
  ];

  cards.forEach((card, i) => {
    const cx = margin + i * (cardW + 4);
    fillRect(doc, cx, y, cardW, 22, C.card, 4);
    // Accent top border
    doc.setDrawColor(...card.color);
    doc.setLineWidth(0.8);
    doc.line(cx + 4, y, cx + cardW - 4, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...C.gray400);
    doc.text(card.label.toUpperCase(), cx + 4, y + 7);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...card.color);
    doc.text(card.value, cx + 4, y + 17);
  });
  y += 28;

  // ── Savings rate + budget row ───────────────────────────────────────────────
  const srW = budget ? (contentW - 4) / 2 : contentW;

  // Savings rate card
  fillRect(doc, margin, y, srW, 20, C.card, 4);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(...C.gray400);
  doc.text('SAVINGS RATE', margin + 4, y + 7);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  const savingsColor = savingsRate >= 20 ? C.emerald : C.amber;
  doc.setTextColor(...savingsColor);
  doc.text(`${savingsRate}%`, margin + 4, y + 17);
  // Mini progress bar
  const barX = margin + 35, barY = y + 13, barW2 = srW - 42, barH = 4;
  fillRect(doc, barX, barY, barW2, barH, C.gray800, 2);
  if (savingsRate > 0) {
    const fillW = Math.min((savingsRate / 100) * barW2, barW2);
    doc.setFillColor(...(savingsRate >= 20 ? C.emerald : C.amber));
    doc.roundedRect(barX, barY, fillW, barH, 2, 2, 'F');
  }

  // Budget card (if set)
  if (budget) {
    const bx = margin + srW + 4;
    const bW = contentW - srW - 4;
    fillRect(doc, bx, y, bW, 20, C.card, 4);
    const pct = budget.percentage ?? 0;
    const statusColor = pct >= 90 ? C.rose : pct >= 75 ? C.amber : C.emerald;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...C.gray400);
    doc.text('BUDGET USAGE', bx + 4, y + 7);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...statusColor);
    doc.text(`${fmt(budget.spent)} / ${fmt(budget.limit)}  (${pct}%)`, bx + 4, y + 15);
  }
  y += 26;

  // ── Category breakdown table ────────────────────────────────────────────────
  if (categoryRows.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...C.white);
    doc.text('Expenses by Category', margin, y);
    y += 4;

    autoTable(doc, {
      startY: y,
      head: [['Category', 'Amount', '% of Expenses']],
      body: categoryRows,
      theme: 'plain',
      styles: {
        font: 'helvetica',
        fontSize: 8,
        textColor: C.gray300,
        fillColor: C.card,
        cellPadding: { top: 3, bottom: 3, left: 4, right: 4 },
      },
      headStyles: {
        fillColor: [38, 38, 60],
        textColor: C.gray400,
        fontStyle: 'bold',
        fontSize: 7,
      },
      alternateRowStyles: { fillColor: [22, 22, 38] },
      columnStyles: {
        0: { cellWidth: 60 },
        1: { cellWidth: 40, halign: 'right' },
        2: { cellWidth: 30, halign: 'right' },
      },
      margin: { left: margin, right: margin },
      tableLineColor: C.gray700,
      tableLineWidth: 0.1,
    });
    y = doc.lastAutoTable.finalY + 8;
  }

  // ── Transaction list ────────────────────────────────────────────────────────
  if (txRows.length > 0) {
    // Start new page if not enough space
    if (y > PH - 70) {
      doc.addPage();
      fillRect(doc, 0, 0, PW, PH, C.dark);
      y = 20;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...C.white);
    doc.text(`Transactions  (${monthTx.length > 30 ? 'top 30 of ' + monthTx.length : monthTx.length})`, margin, y);
    y += 4;

    autoTable(doc, {
      startY: y,
      head: [['Date', 'Category', 'Note', 'Type', 'Amount']],
      body: txRows,
      theme: 'plain',
      styles: {
        font: 'helvetica',
        fontSize: 7.5,
        textColor: C.gray300,
        fillColor: C.card,
        cellPadding: { top: 2.5, bottom: 2.5, left: 4, right: 4 },
        overflow: 'ellipsize',
      },
      headStyles: {
        fillColor: [38, 38, 60],
        textColor: C.gray400,
        fontStyle: 'bold',
        fontSize: 7,
      },
      alternateRowStyles: { fillColor: [22, 22, 38] },
      columnStyles: {
        0: { cellWidth: 18 },
        1: { cellWidth: 30 },
        2: { cellWidth: 'auto' },
        3: { cellWidth: 14, halign: 'center' },
        4: { cellWidth: 28, halign: 'right' },
      },
      didParseCell: (data) => {
        if (data.column.index === 3 && data.section === 'body') {
          data.cell.styles.textColor = data.cell.raw === '+' ? C.emerald : C.rose;
          data.cell.styles.fontStyle = 'bold';
        }
        if (data.column.index === 4 && data.section === 'body') {
          const typeCell = data.row.cells[3];
          if (typeCell?.raw === '+') data.cell.styles.textColor = C.emerald;
          else data.cell.styles.textColor = C.rose;
        }
      },
      margin: { left: margin, right: margin },
      tableLineColor: C.gray700,
      tableLineWidth: 0.1,
    });
  }

  // ── Footer on every page ────────────────────────────────────────────────────
  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    // Footer bar
    fillRect(doc, 0, PH - 12, PW, 12, C.dark);
    doc.setDrawColor(...C.gray700);
    doc.setLineWidth(0.3);
    doc.line(margin, PH - 12, PW - margin, PH - 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...C.gray600);
    doc.text('BudgetFlow  ·  Confidential financial report', margin, PH - 5);
    doc.text(`Page ${p} of ${totalPages}`, PW - margin, PH - 5, { align: 'right' });
  }

  // ── Save ────────────────────────────────────────────────────────────────────
  const fileName = `BudgetFlow_Report_${monthName}_${reportYear}.pdf`;
  doc.save(fileName);
  return fileName;
};
