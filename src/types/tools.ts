export type AnalysisToolName =
  | 'summarize_numeric'
  | 'group_by'
  | 'trend_over_time'
  | 'compare_groups'
  | 'detect_outliers'
  | 'correlation'
  | 'missingness'
  | 'distribution'
  | 'duplicates'
  | 'top_bottom';

export interface ToolInvocation {
  tool: AnalysisToolName;
  params: Record<string, any>;
  reason: string;
  expectedOutcome?: string;
}

export interface CalculationMetadata {
  tool: AnalysisToolName;
  evidenceId: string;
  timestamp: string;
  executionTimeMs: number;
  inputParams: Record<string, any>;
  sampleSize: number;
}

export interface BaseToolResult {
  evidenceId: string;
  tool: AnalysisToolName;
  metadata: CalculationMetadata;
  success: boolean;
  error?: string;
}

export interface SummarizeNumericResult extends BaseToolResult {
  tool: 'summarize_numeric';
  column: string;
  count: number;
  sum: number;
  average: number;
  minimum: number;
  maximum: number;
  median: number;
  stdDev: number;
}

export interface GroupByItem {
  category: string;
  count: number;
  sum?: number;
  average?: number;
  minimum?: number;
  maximum?: number;
  percentageOfTotal?: number;
}

export interface GroupByResult extends BaseToolResult {
  tool: 'group_by';
  groupByColumn: string;
  metricColumn?: string;
  aggregation: 'count' | 'sum' | 'avg' | 'min' | 'max';
  items: GroupByItem[];
  totalRecordsGrouped: number;
}

export interface TrendDataPoint {
  period: string; // e.g. "2026-01", "2026-02"
  metricValue: number;
  count: number;
  pctChange?: number;
}

export interface TrendOverTimeResult extends BaseToolResult {
  tool: 'trend_over_time';
  dateColumn: string;
  metricColumn: string;
  granularity: 'day' | 'week' | 'month' | 'quarter';
  dataPoints: TrendDataPoint[];
  overallChangePct: number;
  highestPeriod: { period: string; value: number };
  lowestPeriod: { period: string; value: number };
  trendDirection: 'increasing' | 'decreasing' | 'stable' | 'volatile';
}

export interface CompareGroupsResult extends BaseToolResult {
  tool: 'compare_groups';
  groupColumn: string;
  metrics: {
    column: string;
    averages: Record<string, number>;
    sums: Record<string, number>;
  }[];
  categories: string[];
}

export interface OutlierItem {
  rowIndex: number;
  value: number;
  recordSummary: Record<string, any>;
}

export interface DetectOutliersResult extends BaseToolResult {
  tool: 'detect_outliers';
  column: string;
  method: 'IQR';
  q1: number;
  q3: number;
  iqr: number;
  lowerBound: number;
  upperBound: number;
  outlierCount: number;
  outlierPercentage: number;
  outliers: OutlierItem[];
}

export interface CorrelationResult extends BaseToolResult {
  tool: 'correlation';
  columnA: string;
  columnB: string;
  r: number;
  sampleSize: number;
  strength: 'strong_positive' | 'moderate_positive' | 'weak' | 'moderate_negative' | 'strong_negative';
  disclaimer: string;
}

export interface MissingnessColumnStat {
  column: string;
  missingCount: number;
  missingPercentage: number;
  totalCount: number;
}

export interface MissingnessResult extends BaseToolResult {
  tool: 'missingness';
  columns: MissingnessColumnStat[];
  totalMissingCells: number;
  totalCells: number;
  overallMissingPercentage: number;
}

export interface DistributionBin {
  binRange: string;
  min: number;
  max: number;
  count: number;
  percentage: number;
}

export interface DistributionResult extends BaseToolResult {
  tool: 'distribution';
  column: string;
  binCount: number;
  bins: DistributionBin[];
  min: number;
  max: number;
}

export interface DuplicatesResult extends BaseToolResult {
  tool: 'duplicates';
  totalRows: number;
  duplicateCount: number;
  duplicatePercentage: number;
  sampleDuplicates: Record<string, any>[];
}

export interface TopBottomItem {
  key: string;
  value: number;
  rank: number;
}

export interface TopBottomResult extends BaseToolResult {
  tool: 'top_bottom';
  dimensionColumn: string;
  metricColumn: string;
  topN: TopBottomItem[];
  bottomN: TopBottomItem[];
}

export type AnyToolResult =
  | SummarizeNumericResult
  | GroupByResult
  | TrendOverTimeResult
  | CompareGroupsResult
  | DetectOutliersResult
  | CorrelationResult
  | MissingnessResult
  | DistributionResult
  | DuplicatesResult
  | TopBottomResult;
