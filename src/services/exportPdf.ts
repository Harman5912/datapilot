import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BIReport } from '../types/report';

export function exportReportToPdf(report: BIReport): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;

  // Header Banner
  doc.setFillColor(11, 13, 16); // #0B0D10 Obsidian
  doc.rect(0, 0, pageWidth, 42, 'F');

  // Gold accent bar
  doc.setFillColor(214, 179, 106); // #D6B36A Champagne Gold
  doc.rect(0, 42, pageWidth, 2.5, 'F');

  // Logo & Title
  doc.setTextColor(214, 179, 106);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('DATAPILOT', margin, 18);

  doc.setTextColor(244, 240, 232); // #F4F0E8 Soft Ivory
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('AUTONOMOUS AI BUSINESS INTELLIGENCE REPORT', margin, 26);

  // Metadata right-aligned
  doc.setTextColor(146, 153, 165); // #9299A5
  doc.setFontSize(8.5);
  doc.text(`Generated: ${new Date(report.createdAt).toLocaleDateString()} ${new Date(report.createdAt).toLocaleTimeString()}`, pageWidth - margin, 18, { align: 'right' });
  doc.text(`File: ${report.fileName} (${report.sheetName})`, pageWidth - margin, 24, { align: 'right' });
  doc.text(`Records Analyzed: ${report.totalRecordsAnalyzed.toLocaleString()}`, pageWidth - margin, 30, { align: 'right' });

  let yPos = 52;

  // Objective Box
  doc.setFillColor(21, 25, 32); // #151920
  doc.setDrawColor(214, 179, 106);
  doc.roundedRect(margin, yPos, pageWidth - margin * 2, 16, 2, 2, 'FD');

  doc.setTextColor(214, 179, 106);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('ANALYSIS OBJECTIVE:', margin + 4, yPos + 6);

  doc.setTextColor(244, 240, 232);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const splitObjective = doc.splitTextToSize(report.objective, pageWidth - margin * 2 - 8);
  doc.text(splitObjective, margin + 4, yPos + 11);

  yPos += 22;

  // Section 1: Executive Summary
  doc.setTextColor(11, 13, 16);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('1. EXECUTIVE SUMMARY', margin, yPos);
  yPos += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(50, 50, 50);
  const splitSummary = doc.splitTextToSize(report.executiveSummary, pageWidth - margin * 2);
  doc.text(splitSummary, margin, yPos);
  yPos += splitSummary.length * 4.5 + 6;

  // Section 2: Key Performance Indicators
  doc.setTextColor(11, 13, 16);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('2. KEY PERFORMANCE INDICATORS', margin, yPos);
  yPos += 3;

  const kpiRows = report.kpis.map(k => [
    k.label,
    k.formattedValue,
    k.change ? `${k.change.direction.toUpperCase()} ${k.change.value}%` : 'Baseline',
    k.evidenceId,
    k.description,
  ]);

  autoTable(doc, {
    startY: yPos,
    head: [['Metric', 'Value', 'Shift', 'Evidence ID', 'Operational Context']],
    body: kpiRows,
    theme: 'grid',
    headStyles: {
      fillColor: [21, 25, 32],
      textColor: [214, 179, 106],
      fontSize: 8.5,
      fontStyle: 'bold',
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [30, 30, 30],
    },
    margin: { left: margin, right: margin },
  });

  yPos = (doc as any).lastAutoTable.finalY + 8;

  // Section 3: Key Findings
  doc.setTextColor(11, 13, 16);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('3. DETECTED PATTERNS & INSIGHTS', margin, yPos);
  yPos += 3;

  const findingRows = report.findings.map(f => [
    f.title,
    f.importance,
    f.supportingMetric,
    f.evidenceIds.join(', '),
    f.suggestedAction,
  ]);

  autoTable(doc, {
    startY: yPos,
    head: [['Finding Title', 'Importance', 'Supporting Metric', 'Evidence', 'Suggested Action']],
    body: findingRows,
    theme: 'grid',
    headStyles: {
      fillColor: [21, 25, 32],
      textColor: [214, 179, 106],
      fontSize: 8.5,
      fontStyle: 'bold',
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [30, 30, 30],
    },
    columnStyles: {
      0: { cellWidth: 42 },
      1: { cellWidth: 22 },
      2: { cellWidth: 45 },
      3: { cellWidth: 22 },
      4: { cellWidth: 'auto' },
    },
    margin: { left: margin, right: margin },
  });

  yPos = (doc as any).lastAutoTable.finalY + 8;

  // Check if page break is needed
  if (yPos > pageHeight - 60) {
    doc.addPage();
    yPos = 20;
  }

  // Section 4: Prioritized Recommendations
  doc.setTextColor(11, 13, 16);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('4. STRATEGIC RECOMMENDATIONS', margin, yPos);
  yPos += 3;

  const recRows = report.recommendations.map(r => [
    `Priority ${r.priority}`,
    r.title,
    r.timeframe,
    r.expectedImpact,
    r.description,
  ]);

  autoTable(doc, {
    startY: yPos,
    head: [['Rank', 'Strategic Initiative', 'Timeframe', 'Expected Impact', 'Actionable Execution Plan']],
    body: recRows,
    theme: 'grid',
    headStyles: {
      fillColor: [21, 25, 32],
      textColor: [214, 179, 106],
      fontSize: 8.5,
      fontStyle: 'bold',
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [30, 30, 30],
    },
    columnStyles: {
      0: { cellWidth: 18 },
      1: { cellWidth: 40 },
      2: { cellWidth: 30 },
      3: { cellWidth: 38 },
      4: { cellWidth: 'auto' },
    },
    margin: { left: margin, right: margin },
  });

  // Footer on all pages
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(146, 153, 165);
    doc.text(
      `DATAPILOT Autonomous Intelligence • Verified Evidence Audit • Page ${i} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: 'center' }
    );
  }

  // Trigger download
  const safeName = report.fileName.replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`DATAPILOT_Report_${safeName}_${Date.now()}.pdf`);
}
