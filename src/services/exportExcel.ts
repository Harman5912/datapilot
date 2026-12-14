import * as XLSX from 'xlsx';
import { BIReport } from '../types/report';

export function exportReportToExcel(report: BIReport): void {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Executive Summary
  const execSummaryData = [
    ['DATAPILOT AUTONOMOUS INTELLIGENCE REPORT'],
    ['Report ID', report.id],
    ['Created At', report.createdAt],
    ['Dataset File', report.fileName],
    ['Active Sheet', report.sheetName],
    ['Records Analyzed', report.totalRecordsAnalyzed],
    ['User Objective', report.objective],
    [''],
    ['EXECUTIVE SUMMARY'],
    [report.executiveSummary],
    [''],
    ['KEY PERFORMANCE INDICATORS'],
    ['Metric', 'Calculated Value', 'Formatted', 'Evidence ID', 'Operational Context'],
    ...report.kpis.map(k => [k.label, k.value, k.formattedValue, k.evidenceId, k.description]),
    [''],
    ['SELF-VERIFICATION AUDIT'],
    ['Verification Status', report.verification.isVerified ? 'VERIFIED' : 'PENDING'],
    ['Verification Score', `${report.verification.score} / 100`],
    ['Disclaimer', report.verification.disclaimer],
  ];
  const wsExec = XLSX.utils.aoa_to_sheet(execSummaryData);
  XLSX.utils.book_append_sheet(wb, wsExec, 'Executive Summary');

  // Sheet 2: Key Findings
  const findingsData = [
    ['Finding Title', 'Category', 'Importance', 'Confidence Score', 'Supporting Metric', 'Evidence IDs', 'Suggested Action'],
    ...report.findings.map(f => [
      f.title,
      f.category,
      f.importance,
      `${f.confidenceScore}%`,
      f.supportingMetric,
      f.evidenceIds.join(', '),
      f.suggestedAction,
    ]),
  ];
  const wsFindings = XLSX.utils.aoa_to_sheet(findingsData);
  XLSX.utils.book_append_sheet(wb, wsFindings, 'Key Findings');

  // Sheet 3: Recommendations
  const recData = [
    ['Priority Rank', 'Strategic Initiative', 'Timeframe', 'Expected Impact', 'Strategic Rationale', 'Action Description', 'Linked Evidence'],
    ...report.recommendations.map(r => [
      `Priority ${r.priority}`,
      r.title,
      r.timeframe,
      r.expectedImpact,
      r.rationale,
      r.description,
      r.linkedEvidenceIds.join(', '),
    ]),
  ];
  const wsRec = XLSX.utils.aoa_to_sheet(recData);
  XLSX.utils.book_append_sheet(wb, wsRec, 'Recommendations');

  // Sheet 4: Data Quality
  const dqData = [
    ['DATA QUALITY AUDIT OVERVIEW'],
    ['Total Records', report.dataQuality.totalRecords],
    ['Total Columns', report.dataQuality.totalColumns],
    ['Total Missing Cells', report.dataQuality.missingCells],
    ['Missing Percentage', `${report.dataQuality.missingPercentage}%`],
    ['Duplicate Rows', report.dataQuality.duplicateRows],
    ['Data Health Score', `${report.dataQuality.healthScore} / 100`],
    [''],
    ['DETECTED COLUMN ISSUES'],
    ['Column', 'Identified Issue', 'Recommended Remediation'],
    ...(report.dataQuality.columnIssues && report.dataQuality.columnIssues.length > 0
      ? report.dataQuality.columnIssues.map(ci => [ci.column, ci.issue, ci.recommendation])
      : [['None', 'No severe column anomalies detected', 'Data is ready for modeling']]),
  ];
  const wsDq = XLSX.utils.aoa_to_sheet(dqData);
  XLSX.utils.book_append_sheet(wb, wsDq, 'Data Quality');

  // Sheet 5: Analysis Metrics & Evidence Log
  const evidenceRows = Object.values(report.evidenceRegistry || {}).map(e => [
    e.evidenceId,
    e.tool,
    JSON.stringify(e.metadata?.inputParams || {}),
    e.metadata?.sampleSize || 0,
    `${e.metadata?.executionTimeMs || 0} ms`,
    e.metadata?.timestamp || '',
    JSON.stringify(e),
  ]);

  const metricsData = [
    ['Evidence ID', 'Tool Invoked', 'Input Parameters', 'Sample Size', 'Execution Time', 'Timestamp', 'Raw Output Payload'],
    ...evidenceRows,
  ];
  const wsMetrics = XLSX.utils.aoa_to_sheet(metricsData);
  XLSX.utils.book_append_sheet(wb, wsMetrics, 'Analysis Metrics');

  // Write file
  const safeName = report.fileName.replace(/[^a-zA-Z0-9_-]/g, '_');
  XLSX.writeFile(wb, `DATAPILOT_Summary_${safeName}_${Date.now()}.xlsx`);
}
