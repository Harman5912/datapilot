import { buildSheetProfile } from './fileParser';
import { ParsedWorkbook } from '../types/dataset';

export interface DemoRecord {
  'Transaction Date': string;
  'Product': string;
  'Region': string;
  'Sales Channel': string;
  'Units Sold': number;
  'Revenue': number;
  'Cost': number;
  'Profit': number;
  'Sales Representative': string | null;
}

/**
 * Deterministic pseudo-random number generator (LCG) for reproducible demo data
 */
class DeterministicRNG {
  private seed: number;
  constructor(seed: number = 42) {
    this.seed = seed;
  }
  next(): number {
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return this.seed / 233280;
  }
  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }
  choice<T>(items: T[]): T {
    return items[Math.floor(this.next() * items.length)];
  }
}

export function generateDemoSalesDataset(): DemoRecord[] {
  const rng = new DeterministicRNG(1337);

  const products = [
    { name: 'Enterprise Analytics Suite', basePrice: 4200, unitCost: 1600 },
    { name: 'Cloud Data Pipeline', basePrice: 2400, unitCost: 950 },
    { name: 'Team Collaboration Hub', basePrice: 1100, unitCost: 350 },
    { name: 'AI Prediction Module', basePrice: 5800, unitCost: 2100 },
    { name: 'Security & Audit Pack', basePrice: 1800, unitCost: 600 }
  ];

  const regions = ['North America', 'Europe', 'Asia Pacific', 'Latin America'];
  const channels = ['Direct Sales', 'Enterprise Outbound', 'Partner Network', 'Online Self-Serve'];
  const reps = [
    'Sarah Jenkins',
    'Marcus Thorne',
    'Elena Rostova',
    'David Chen',
    'Amira Patel',
    'Carlos Mendez',
    'Rachel Kim',
    'Liam O\'Connor'
  ];

  const records: DemoRecord[] = [];
  const totalRows = 420;

  // Spans 2026-01-05 to 2026-08-28
  const startDate = new Date('2026-01-05T00:00:00Z').getTime();
  const dayMs = 24 * 60 * 60 * 1000;

  for (let i = 0; i < totalRows; i++) {
    // Spread evenly across 230 days
    const dayOffset = Math.floor((i / totalRows) * 230) + Math.floor(rng.range(-1, 2));
    const recordDate = new Date(startDate + Math.max(0, dayOffset) * dayMs);
    const dateStr = recordDate.toISOString().split('T')[0];
    const month = recordDate.getMonth() + 1; // 1 to 8

    // Weighted product selection
    const product = rng.choice(products);
    let region = rng.choice(regions);
    const channel = rng.choice(channels);
    let rep: string | null = rng.choice(reps);

    // Units
    let units = Math.floor(rng.range(1, 12));

    // Base pricing with small variance
    let priceMultiplier = rng.range(0.92, 1.08);

    // DELIBERATE REVENUE PHENOMENA:
    // 1. May (Month 5) deliberate dip: Latin America sales slumped by 45%, and overall conversion dropped
    if (month === 5) {
      if (region === 'Latin America') {
        units = Math.max(1, Math.floor(units * 0.45));
        priceMultiplier *= 0.85; // heavy discounting
      } else {
        units = Math.max(1, Math.floor(units * 0.72));
      }
    }

    // 2. High performance in North America and Asia Pacific in June and July (rebound)
    if ((month === 6 || month === 7) && (region === 'North America' || region === 'Asia Pacific')) {
      units = Math.floor(units * 1.45);
      priceMultiplier *= 1.05;
    }

    // 3. Deliberate outliers: a few massive enterprise expansion deals
    if (i === 42) {
      // Massive Enterprise Suite expansion in North America
      units = 38;
      priceMultiplier = 1.15;
    } else if (i === 188) {
      // European Government procurement
      units = 29;
      priceMultiplier = 1.05;
    } else if (i === 340) {
      // Asia Pacific multi-region buyout
      units = 32;
      priceMultiplier = 1.12;
    }

    const revenue = Math.round(units * product.basePrice * priceMultiplier);
    const cost = Math.round(units * product.unitCost * rng.range(0.95, 1.05));
    const profit = revenue - cost;

    // 4. Missing values: a realistic ~2% missing sales rep for online or self-serve transactions
    if (channel === 'Online Self-Serve' && rng.next() < 0.35) {
      rep = null;
    } else if (i === 15 || i === 112 || i === 277) {
      rep = null; // Unassigned lead
    }

    records.push({
      'Transaction Date': dateStr,
      'Product': product.name,
      'Region': region,
      'Sales Channel': channel,
      'Units Sold': units,
      'Revenue': revenue,
      'Cost': cost,
      'Profit': profit,
      'Sales Representative': rep,
    });
  }

  return records;
}

/**
 * Builds a ready-to-use ParsedWorkbook from the generated demonstration dataset
 */
export function buildDemoWorkbook(): ParsedWorkbook {
  const records = generateDemoSalesDataset();
  const headers = Object.keys(records[0]);

  // Construct raw grid: header row + data rows
  const rawGrid: any[][] = [];
  rawGrid.push(headers);
  for (const r of records) {
    rawGrid.push(headers.map(h => (r as any)[h]));
  }

  const profile = buildSheetProfile('Sales Transactions', rawGrid, 0);

  return {
    fileName: 'Enterprise_Sales_Q1_Q3_2026.xlsx',
    fileSizeBytes: 84920,
    uploadedAt: new Date().toISOString(),
    sheetNames: ['Sales Transactions'],
    activeSheetName: 'Sales Transactions',
    sheets: {
      'Sales Transactions': {
        rawRows: rawGrid,
        profile,
        records,
      },
    },
  };
}
