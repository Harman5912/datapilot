import {
  AnalysisToolName,
  AnyToolResult,
  CalculationMetadata,
  CompareGroupsResult,
  CorrelationResult,
  DetectOutliersResult,
  DistributionResult,
  DuplicatesResult,
  GroupByResult,
  MissingnessResult,
  SummarizeNumericResult,
  TopBottomResult,
  TrendOverTimeResult,
} from '../types/tools';

let evidenceCounter = 1;

export function resetEvidenceCounter(startAt: number = 1) {
  evidenceCounter = startAt;
}

export function generateEvidenceId(): string {
  const padded = String(evidenceCounter++).padStart(3, '0');
  return `EVID-${padded}`;
}

/**
 * Validates that requested columns exist in dataset records
 */
function validateColumns(records: Record<string, any>[], columnNames: string[]): void {
  if (!records || records.length === 0) {
    throw new Error('Dataset is empty. Cannot execute analytical operations.');
  }
  const firstRecord = records[0];
  const availableCols = new Set(Object.keys(firstRecord));

  for (const col of columnNames) {
    if (!availableCols.has(col)) {
      throw new Error(`Column "${col}" was not found in worksheet. Available columns: ${Array.from(availableCols).join(', ')}`);
    }
  }
}

/**
 * Extracts valid numeric values from a column
 */
function extractNumericArray(records: Record<string, any>[], column: string): number[] {
  const nums: number[] = [];
  for (const r of records) {
    const val = r[column];
    if (val !== null && val !== undefined && val !== '') {
      const parsed = typeof val === 'number' ? val : Number(String(val).replace(/[$,€£%]/g, '').replace(/,/g, ''));
      if (!isNaN(parsed) && isFinite(parsed)) {
        nums.push(parsed);
      }
    }
  }
  return nums;
}

// 1. summarize_numeric
export function summarizeNumeric(
  records: Record<string, any>[],
  column: string
): SummarizeNumericResult {
  const startTime = performance.now();
  validateColumns(records, [column]);
  const nums = extractNumericArray(records, column);

  if (nums.length === 0) {
    throw new Error(`Column "${column}" contains no valid numeric data to summarize.`);
  }

  nums.sort((a, b) => a - b);
  const count = nums.length;
  const sum = nums.reduce((acc, curr) => acc + curr, 0);
  const average = sum / count;
  const minimum = nums[0];
  const maximum = nums[nums.length - 1];

  let median: number;
  const mid = Math.floor(count / 2);
  if (count % 2 === 0) {
    median = (nums[mid - 1] + nums[mid]) / 2;
  } else {
    median = nums[mid];
  }

  // Sample standard deviation
  const variance = count > 1 
    ? nums.reduce((acc, curr) => acc + Math.pow(curr - average, 2), 0) / (count - 1)
    : 0;
  const stdDev = Math.sqrt(variance);

  const evidenceId = generateEvidenceId();
  const executionTimeMs = Number((performance.now() - startTime).toFixed(2));

  return {
    tool: 'summarize_numeric',
    evidenceId,
    column,
    count,
    sum: Number(sum.toFixed(2)),
    average: Number(average.toFixed(2)),
    minimum: Number(minimum.toFixed(2)),
    maximum: Number(maximum.toFixed(2)),
    median: Number(median.toFixed(2)),
    stdDev: Number(stdDev.toFixed(2)),
    success: true,
    metadata: {
      tool: 'summarize_numeric',
      evidenceId,
      timestamp: new Date().toISOString(),
      executionTimeMs,
      inputParams: { column },
      sampleSize: count,
    },
  };
}

// 2. group_by
export function groupBy(
  records: Record<string, any>[],
  groupByColumn: string,
  metricColumn?: string,
  aggregation: 'count' | 'sum' | 'avg' | 'min' | 'max' = 'sum'
): GroupByResult {
  const startTime = performance.now();
  validateColumns(records, metricColumn ? [groupByColumn, metricColumn] : [groupByColumn]);

  const groups = new Map<string, { count: number; values: number[] }>();

  for (const r of records) {
    const rawCategory = r[groupByColumn];
    const category = rawCategory !== null && rawCategory !== undefined && String(rawCategory).trim() !== ''
      ? String(rawCategory).trim()
      : '(Blank / Unassigned)';

    if (!groups.has(category)) {
      groups.set(category, { count: 0, values: [] });
    }

    const group = groups.get(category)!;
    group.count++;

    if (metricColumn) {
      const val = r[metricColumn];
      if (val !== null && val !== undefined && val !== '') {
        const parsed = typeof val === 'number' ? val : Number(String(val).replace(/[$,€£%]/g, '').replace(/,/g, ''));
        if (!isNaN(parsed) && isFinite(parsed)) {
          group.values.push(parsed);
        }
      }
    }
  }

  let totalMetricSum = 0;
  const rawItems = Array.from(groups.entries()).map(([cat, data]) => {
    let sum: number | undefined;
    let avg: number | undefined;
    let min: number | undefined;
    let max: number | undefined;

    if (metricColumn && data.values.length > 0) {
      sum = data.values.reduce((a, b) => a + b, 0);
      avg = sum / data.values.length;
      min = Math.min(...data.values);
      max = Math.max(...data.values);
      totalMetricSum += sum;
    }

    return {
      category: cat,
      count: data.count,
      sum: sum !== undefined ? Number(sum.toFixed(2)) : undefined,
      average: avg !== undefined ? Number(avg.toFixed(2)) : undefined,
      minimum: min !== undefined ? Number(min.toFixed(2)) : undefined,
      maximum: max !== undefined ? Number(max.toFixed(2)) : undefined,
    };
  });

  // Sort ranked results
  rawItems.sort((a, b) => {
    if (metricColumn) {
      if (aggregation === 'avg') return (b.average || 0) - (a.average || 0);
      if (aggregation === 'min') return (b.minimum || 0) - (a.minimum || 0);
      if (aggregation === 'max') return (b.maximum || 0) - (a.maximum || 0);
      return (b.sum || 0) - (a.sum || 0);
    }
    return b.count - a.count;
  });

  // Calculate percentages
  const items = rawItems.map(item => {
    let pct: number | undefined;
    if (metricColumn && totalMetricSum > 0 && item.sum !== undefined) {
      pct = Number(((item.sum / totalMetricSum) * 100).toFixed(1));
    } else if (records.length > 0) {
      pct = Number(((item.count / records.length) * 100).toFixed(1));
    }
    return { ...item, percentageOfTotal: pct };
  });

  const evidenceId = generateEvidenceId();
  const executionTimeMs = Number((performance.now() - startTime).toFixed(2));

  return {
    tool: 'group_by',
    evidenceId,
    groupByColumn,
    metricColumn,
    aggregation,
    items,
    totalRecordsGrouped: records.length,
    success: true,
    metadata: {
      tool: 'group_by',
      evidenceId,
      timestamp: new Date().toISOString(),
      executionTimeMs,
      inputParams: { groupByColumn, metricColumn, aggregation },
      sampleSize: records.length,
    },
  };
}

// 3. trend_over_time
export function trendOverTime(
  records: Record<string, any>[],
  dateColumn: string,
  metricColumn: string,
  granularity: 'day' | 'week' | 'month' | 'quarter' = 'month'
): TrendOverTimeResult {
  const startTime = performance.now();
  validateColumns(records, [dateColumn, metricColumn]);

  const periods = new Map<string, { sum: number; count: number }>();

  for (const r of records) {
    const rawDate = r[dateColumn];
    const rawMetric = r[metricColumn];
    if (rawDate === null || rawDate === undefined || rawMetric === null || rawMetric === undefined) {
      continue;
    }

    let d: Date;
    if (rawDate instanceof Date) {
      d = rawDate;
    } else {
      const parsed = Date.parse(String(rawDate));
      if (isNaN(parsed)) continue;
      d = new Date(parsed);
    }

    const metricVal = typeof rawMetric === 'number' ? rawMetric : Number(String(rawMetric).replace(/[$,€£%]/g, '').replace(/,/g, ''));
    if (isNaN(metricVal) || !isFinite(metricVal)) continue;

    let periodKey = '';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');

    if (granularity === 'month') {
      periodKey = `${year}-${month}`;
    } else if (granularity === 'quarter') {
      const q = Math.floor(d.getMonth() / 3) + 1;
      periodKey = `${year}-Q${q}`;
    } else if (granularity === 'day') {
      periodKey = `${year}-${month}-${day}`;
    } else {
      // Week granularity (approximated ISO week or month-week)
      const weekNum = Math.ceil(d.getDate() / 7);
      periodKey = `${year}-${month}-W${weekNum}`;
    }

    if (!periods.has(periodKey)) {
      periods.set(periodKey, { sum: 0, count: 0 });
    }
    const current = periods.get(periodKey)!;
    current.sum += metricVal;
    current.count += 1;
  }

  // Sort periods chronologically
  const sortedPeriodKeys = Array.from(periods.keys()).sort();
  if (sortedPeriodKeys.length === 0) {
    throw new Error(`No valid date entries found in column "${dateColumn}".`);
  }

  const dataPoints: { period: string; metricValue: number; count: number; pctChange?: number }[] = [];
  let prevValue: number | null = null;

  for (const pKey of sortedPeriodKeys) {
    const data = periods.get(pKey)!;
    const metricValue = Number(data.sum.toFixed(2));
    let pctChange: number | undefined;

    if (prevValue !== null && prevValue > 0) {
      pctChange = Number((((metricValue - prevValue) / prevValue) * 100).toFixed(1));
    }
    prevValue = metricValue;

    dataPoints.push({
      period: pKey,
      metricValue,
      count: data.count,
      pctChange,
    });
  }

  // Overall change
  const firstVal = dataPoints[0].metricValue;
  const lastVal = dataPoints[dataPoints.length - 1].metricValue;
  const overallChangePct = firstVal > 0 ? Number((((lastVal - firstVal) / firstVal) * 100).toFixed(1)) : 0;

  // Highest and lowest periods
  let highest = dataPoints[0];
  let lowest = dataPoints[0];
  for (const dp of dataPoints) {
    if (dp.metricValue > highest.metricValue) highest = dp;
    if (dp.metricValue < lowest.metricValue) lowest = dp;
  }

  // Determine trend direction
  let trendDirection: 'increasing' | 'decreasing' | 'stable' | 'volatile' = 'stable';
  if (overallChangePct >= 8) trendDirection = 'increasing';
  else if (overallChangePct <= -8) trendDirection = 'decreasing';
  else {
    // Check volatility
    let changes = dataPoints.map(d => Math.abs(d.pctChange || 0));
    const avgChange = changes.reduce((a, b) => a + b, 0) / (changes.length || 1);
    if (avgChange > 15) trendDirection = 'volatile';
  }

  const evidenceId = generateEvidenceId();
  const executionTimeMs = Number((performance.now() - startTime).toFixed(2));

  return {
    tool: 'trend_over_time',
    evidenceId,
    dateColumn,
    metricColumn,
    granularity,
    dataPoints,
    overallChangePct,
    highestPeriod: { period: highest.period, value: highest.metricValue },
    lowestPeriod: { period: lowest.period, value: lowest.metricValue },
    trendDirection,
    success: true,
    metadata: {
      tool: 'trend_over_time',
      evidenceId,
      timestamp: new Date().toISOString(),
      executionTimeMs,
      inputParams: { dateColumn, metricColumn, granularity },
      sampleSize: records.length,
    },
  };
}

// 4. compare_groups
export function compareGroups(
  records: Record<string, any>[],
  groupColumn: string,
  metricColumns: string[]
): CompareGroupsResult {
  const startTime = performance.now();
  validateColumns(records, [groupColumn, ...metricColumns]);

  const categoriesSet = new Set<string>();
  for (const r of records) {
    const raw = r[groupColumn];
    categoriesSet.add(raw ? String(raw).trim() : '(Blank)');
  }
  const categories = Array.from(categoriesSet);

  const metrics = metricColumns.map(col => {
    const sums: Record<string, number> = {};
    const counts: Record<string, number> = {};

    categories.forEach(c => {
      sums[c] = 0;
      counts[c] = 0;
    });

    for (const r of records) {
      const cat = r[groupColumn] ? String(r[groupColumn]).trim() : '(Blank)';
      const val = r[col];
      if (val !== null && val !== undefined && val !== '') {
        const num = typeof val === 'number' ? val : Number(String(val).replace(/[$,€£%]/g, '').replace(/,/g, ''));
        if (!isNaN(num) && isFinite(num)) {
          sums[cat] += num;
          counts[cat]++;
        }
      }
    }

    const averages: Record<string, number> = {};
    categories.forEach(c => {
      averages[c] = counts[c] > 0 ? Number((sums[c] / counts[c]).toFixed(2)) : 0;
      sums[c] = Number(sums[c].toFixed(2));
    });

    return {
      column: col,
      averages,
      sums,
    };
  });

  const evidenceId = generateEvidenceId();
  const executionTimeMs = Number((performance.now() - startTime).toFixed(2));

  return {
    tool: 'compare_groups',
    evidenceId,
    groupColumn,
    categories,
    metrics,
    success: true,
    metadata: {
      tool: 'compare_groups',
      evidenceId,
      timestamp: new Date().toISOString(),
      executionTimeMs,
      inputParams: { groupColumn, metricColumns },
      sampleSize: records.length,
    },
  };
}

// 5. detect_outliers
export function detectOutliers(
  records: Record<string, any>[],
  column: string
): DetectOutliersResult {
  const startTime = performance.now();
  validateColumns(records, [column]);

  const indexedNums: { index: number; value: number; record: Record<string, any> }[] = [];

  records.forEach((r, idx) => {
    const val = r[column];
    if (val !== null && val !== undefined && val !== '') {
      const num = typeof val === 'number' ? val : Number(String(val).replace(/[$,€£%]/g, '').replace(/,/g, ''));
      if (!isNaN(num) && isFinite(num)) {
        indexedNums.push({ index: idx, value: num, record: r });
      }
    }
  });

  if (indexedNums.length < 4) {
    throw new Error(`Insufficient numeric sample size in column "${column}" for statistical IQR outlier detection.`);
  }

  // Sort values
  indexedNums.sort((a, b) => a.value - b.value);
  const n = indexedNums.length;

  const q1Index = Math.floor(n * 0.25);
  const q3Index = Math.floor(n * 0.75);
  const q1 = indexedNums[q1Index].value;
  const q3 = indexedNums[q3Index].value;
  const iqr = q3 - q1;

  const lowerBound = Number((q1 - 1.5 * iqr).toFixed(2));
  const upperBound = Number((q3 + 1.5 * iqr).toFixed(2));

  const outliers: { rowIndex: number; value: number; recordSummary: Record<string, any> }[] = [];

  for (const item of indexedNums) {
    if (item.value < lowerBound || item.value > upperBound) {
      // Pick top 4 descriptive fields for recordSummary
      const summary: Record<string, any> = {};
      const keys = Object.keys(item.record).slice(0, 5);
      keys.forEach(k => summary[k] = item.record[k]);

      outliers.push({
        rowIndex: item.index + 1, // 1-based index
        value: item.value,
        recordSummary: summary,
      });
    }
  }

  const outlierPercentage = Number(((outliers.length / n) * 100).toFixed(1));
  const evidenceId = generateEvidenceId();
  const executionTimeMs = Number((performance.now() - startTime).toFixed(2));

  return {
    tool: 'detect_outliers',
    evidenceId,
    column,
    method: 'IQR',
    q1: Number(q1.toFixed(2)),
    q3: Number(q3.toFixed(2)),
    iqr: Number(iqr.toFixed(2)),
    lowerBound,
    upperBound,
    outlierCount: outliers.length,
    outlierPercentage,
    outliers: outliers.slice(0, 20), // top 20 outliers
    success: true,
    metadata: {
      tool: 'detect_outliers',
      evidenceId,
      timestamp: new Date().toISOString(),
      executionTimeMs,
      inputParams: { column, method: 'IQR' },
      sampleSize: n,
    },
  };
}

// 6. correlation
export function correlation(
  records: Record<string, any>[],
  columnA: string,
  columnB: string
): CorrelationResult {
  const startTime = performance.now();
  validateColumns(records, [columnA, columnB]);

  const pairs: { x: number; y: number }[] = [];

  for (const r of records) {
    const valA = r[columnA];
    const valB = r[columnB];
    if (valA !== null && valA !== undefined && valB !== null && valB !== undefined) {
      const numA = typeof valA === 'number' ? valA : Number(String(valA).replace(/[$,€£%]/g, '').replace(/,/g, ''));
      const numB = typeof valB === 'number' ? valB : Number(String(valB).replace(/[$,€£%]/g, '').replace(/,/g, ''));
      if (!isNaN(numA) && isFinite(numA) && !isNaN(numB) && isFinite(numB)) {
        pairs.push({ x: numA, y: numB });
      }
    }
  }

  if (pairs.length < 3) {
    throw new Error(`Insufficient paired data points between "${columnA}" and "${columnB}" to compute correlation.`);
  }

  const n = pairs.length;
  const meanX = pairs.reduce((acc, p) => acc + p.x, 0) / n;
  const meanY = pairs.reduce((acc, p) => acc + p.y, 0) / n;

  let numerator = 0;
  let denomX = 0;
  let denomY = 0;

  for (const p of pairs) {
    const dx = p.x - meanX;
    const dy = p.y - meanY;
    numerator += dx * dy;
    denomX += dx * dx;
    denomY += dy * dy;
  }

  const denominator = Math.sqrt(denomX * denomY);
  const r = denominator === 0 ? 0 : Number((numerator / denominator).toFixed(4));

  let strength: 'strong_positive' | 'moderate_positive' | 'weak' | 'moderate_negative' | 'strong_negative' = 'weak';
  if (r >= 0.7) strength = 'strong_positive';
  else if (r >= 0.4) strength = 'moderate_positive';
  else if (r <= -0.7) strength = 'strong_negative';
  else if (r <= -0.4) strength = 'moderate_negative';

  const evidenceId = generateEvidenceId();
  const executionTimeMs = Number((performance.now() - startTime).toFixed(2));

  return {
    tool: 'correlation',
    evidenceId,
    columnA,
    columnB,
    r,
    sampleSize: n,
    strength,
    disclaimer: 'Correlation indicates statistical association only and does not establish causal dependency.',
    success: true,
    metadata: {
      tool: 'correlation',
      evidenceId,
      timestamp: new Date().toISOString(),
      executionTimeMs,
      inputParams: { columnA, columnB },
      sampleSize: n,
    },
  };
}

// 7. missingness
export function missingness(records: Record<string, any>[]): MissingnessResult {
  const startTime = performance.now();
  if (!records || records.length === 0) {
    throw new Error('Dataset is empty.');
  }

  const columns = Object.keys(records[0]);
  const totalRows = records.length;
  let totalMissingCells = 0;

  const columnStats = columns.map(col => {
    let missing = 0;
    for (const r of records) {
      const v = r[col];
      if (v === null || v === undefined || v === '') {
        missing++;
      }
    }
    totalMissingCells += missing;
    return {
      column: col,
      missingCount: missing,
      missingPercentage: Number(((missing / totalRows) * 100).toFixed(1)),
      totalCount: totalRows,
    };
  });

  const totalCells = totalRows * columns.length;
  const overallMissingPercentage = Number(((totalMissingCells / totalCells) * 100).toFixed(1));

  const evidenceId = generateEvidenceId();
  const executionTimeMs = Number((performance.now() - startTime).toFixed(2));

  return {
    tool: 'missingness',
    evidenceId,
    columns: columnStats,
    totalMissingCells,
    totalCells,
    overallMissingPercentage,
    success: true,
    metadata: {
      tool: 'missingness',
      evidenceId,
      timestamp: new Date().toISOString(),
      executionTimeMs,
      inputParams: {},
      sampleSize: totalRows,
    },
  };
}

// 8. distribution
export function distribution(
  records: Record<string, any>[],
  column: string,
  binCount: number = 7
): DistributionResult {
  const startTime = performance.now();
  validateColumns(records, [column]);
  const nums = extractNumericArray(records, column);

  if (nums.length === 0) {
    throw new Error(`No numeric values in column "${column}" for distribution calculation.`);
  }

  nums.sort((a, b) => a - b);
  const min = nums[0];
  const max = nums[nums.length - 1];

  const range = max - min;
  const step = range === 0 ? 1 : range / binCount;

  const bins: { binRange: string; min: number; max: number; count: number; percentage: number }[] = [];

  for (let i = 0; i < binCount; i++) {
    const bMin = min + i * step;
    const bMax = i === binCount - 1 ? max : min + (i + 1) * step;
    const count = nums.filter(v => (i === binCount - 1 ? v >= bMin && v <= bMax : v >= bMin && v < bMax)).length;
    const pct = Number(((count / nums.length) * 100).toFixed(1));

    bins.push({
      binRange: `${Math.round(bMin).toLocaleString()} - ${Math.round(bMax).toLocaleString()}`,
      min: Number(bMin.toFixed(1)),
      max: Number(bMax.toFixed(1)),
      count,
      percentage: pct,
    });
  }

  const evidenceId = generateEvidenceId();
  const executionTimeMs = Number((performance.now() - startTime).toFixed(2));

  return {
    tool: 'distribution',
    evidenceId,
    column,
    binCount,
    bins,
    min: Number(min.toFixed(2)),
    max: Number(max.toFixed(2)),
    success: true,
    metadata: {
      tool: 'distribution',
      evidenceId,
      timestamp: new Date().toISOString(),
      executionTimeMs,
      inputParams: { column, binCount },
      sampleSize: nums.length,
    },
  };
}

// 9. duplicates
export function duplicates(records: Record<string, any>[]): DuplicatesResult {
  const startTime = performance.now();
  if (!records || records.length === 0) {
    throw new Error('Dataset is empty.');
  }

  const seen = new Set<string>();
  const dupes: Record<string, any>[] = [];

  for (const r of records) {
    const serialized = JSON.stringify(r);
    if (seen.has(serialized)) {
      dupes.push(r);
    } else {
      seen.add(serialized);
    }
  }

  const duplicatePercentage = Number(((dupes.length / records.length) * 100).toFixed(2));
  const evidenceId = generateEvidenceId();
  const executionTimeMs = Number((performance.now() - startTime).toFixed(2));

  return {
    tool: 'duplicates',
    evidenceId,
    totalRows: records.length,
    duplicateCount: dupes.length,
    duplicatePercentage,
    sampleDuplicates: dupes.slice(0, 5),
    success: true,
    metadata: {
      tool: 'duplicates',
      evidenceId,
      timestamp: new Date().toISOString(),
      executionTimeMs,
      inputParams: {},
      sampleSize: records.length,
    },
  };
}

// 10. top_bottom
export function topBottom(
  records: Record<string, any>[],
  dimensionColumn: string,
  metricColumn: string,
  n: number = 3
): TopBottomResult {
  const startTime = performance.now();
  validateColumns(records, [dimensionColumn, metricColumn]);

  const groupRes = groupBy(records, dimensionColumn, metricColumn, 'sum');
  const items = groupRes.items;

  const topN = items.slice(0, n).map((item, idx) => ({
    key: item.category,
    value: item.sum || 0,
    rank: idx + 1,
  }));

  const bottomN = [...items].reverse().slice(0, n).map((item, idx) => ({
    key: item.category,
    value: item.sum || 0,
    rank: items.length - idx,
  }));

  const evidenceId = generateEvidenceId();
  const executionTimeMs = Number((performance.now() - startTime).toFixed(2));

  return {
    tool: 'top_bottom',
    evidenceId,
    dimensionColumn,
    metricColumn,
    topN,
    bottomN,
    success: true,
    metadata: {
      tool: 'top_bottom',
      evidenceId,
      timestamp: new Date().toISOString(),
      executionTimeMs,
      inputParams: { dimensionColumn, metricColumn, n },
      sampleSize: records.length,
    },
  };
}

/**
 * Validated Dispatcher for the 10 fixed tools
 */
export function executeTool(
  toolName: AnalysisToolName,
  params: Record<string, any>,
  records: Record<string, any>[]
): AnyToolResult {
  switch (toolName) {
    case 'summarize_numeric':
      return summarizeNumeric(records, params.column);
    case 'group_by':
      return groupBy(records, params.groupByColumn, params.metricColumn, params.aggregation);
    case 'trend_over_time':
      return trendOverTime(records, params.dateColumn, params.metricColumn, params.granularity);
    case 'compare_groups':
      return compareGroups(records, params.groupColumn, params.metricColumns);
    case 'detect_outliers':
      return detectOutliers(records, params.column);
    case 'correlation':
      return correlation(records, params.columnA, params.columnB);
    case 'missingness':
      return missingness(records);
    case 'distribution':
      return distribution(records, params.column, params.binCount);
    case 'duplicates':
      return duplicates(records);
    case 'top_bottom':
      return topBottom(records, params.dimensionColumn, params.metricColumn, params.n);
    default:
      throw new Error(`Unsupported analytical tool: "${toolName}". Tool registry contains only validated operations.`);
  }
}
