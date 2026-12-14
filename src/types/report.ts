import { AnyToolResult } from './tools';
import { AgentPlan } from './agent';
import { SheetProfile } from './dataset';

export type FindingImportance = 'Critical' | 'High' | 'Moderate' | 'Informational';
export type MetricFormat = 'currency' | 'percentage' | 'number' | 'integer' | 'decimal';

export interface ReportKPI {
  id: string;
  label: string;
  value: number | string;
  formattedValue: string;
  format: MetricFormat;
  change?: {
    value: number;
    direction: 'up' | 'down' | 'neutral';
    isPositive: boolean;
    periodLabel?: string;
  };
  evidenceId: string;
  description: string;
}

export interface ReportFinding {
  id: string;
  title: string;
  explanation: string;
  supportingMetric: string;
  evidenceIds: string[];
  importance: FindingImportance;
  confidenceScore: number; // 0 to 100
  suggestedAction: string;
  category: 'positive_trend' | 'negative_trend' | 'anomaly' | 'pattern' | 'risk';
}

export interface ReportRecommendation {
  id: string;
  priority: 1 | 2 | 3;
  title: string;
  description: string;
  rationale: string;
  expectedImpact: string;
  timeframe: 'Immediate (0-30 days)' | 'Medium-term (1-3 months)' | 'Strategic (3-6 months)';
  linkedEvidenceIds: string[];
}

export interface VerificationCheck {
  criterion: string;
  passed: boolean;
  notes: string;
}

export interface SelfVerificationReport {
  isVerified: boolean;
  score: number; // 0 - 100
  checks: VerificationCheck[];
  unsupportedClaimsRemoved: number;
  dataLimitations: string[];
  disclaimer: string;
}

export interface ChartRecommendation {
  id: string;
  title: string;
  subtitle: string;
  chartType: 'line' | 'bar' | 'horizontal_bar' | 'donut' | 'pie' | 'histogram' | 'scatter' | 'area';
  xAxisKey: string;
  xAxisLabel: string;
  yAxisKey: string;
  yAxisLabel: string;
  data: any[];
  evidenceId: string;
  colorScheme?: string[];
}

export interface BIReport {
  id: string;
  title: string;
  createdAt: string;
  fileName: string;
  sheetName: string;
  totalRecordsAnalyzed: number;
  objective: string;
  executiveSummary: string;
  kpis: ReportKPI[];
  findings: ReportFinding[];
  recommendations: ReportRecommendation[];
  charts: ChartRecommendation[];
  verification: SelfVerificationReport;
  dataQuality: {
    totalRecords: number;
    totalColumns: number;
    missingCells: number;
    missingPercentage: number;
    duplicateRows: number;
    healthScore: number; // 0-100
    columnIssues: { column: string; issue: string; recommendation: string }[];
  };
  plan: AgentPlan;
  evidenceRegistry: Record<string, AnyToolResult>;
}
