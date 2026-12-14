export type ColumnType = 'numeric' | 'text' | 'date' | 'boolean' | 'mixed';

export interface ColumnProfile {
  name: string;
  type: ColumnType;
  nonNullCount: number;
  nullCount: number;
  nullPercentage: number;
  uniqueCount: number;
  sampleValues: (string | number | boolean | null)[];
  isPotentialMeasure: boolean;
  isPotentialDimension: boolean;
  isPotentialDate: boolean;
  // Numeric metrics if numeric
  min?: number;
  max?: number;
  avg?: number;
}

export interface SheetProfile {
  name: string;
  rowCount: number;
  columnCount: number;
  headerRowIndex: number;
  headers: string[];
  columns: ColumnProfile[];
  previewRows: Record<string, any>[];
  missingValuesTotal: number;
  missingPercentageTotal: number;
  duplicateRowsCount: number;
}

export interface ParsedWorkbook {
  fileName: string;
  fileSizeBytes: number;
  uploadedAt: string;
  sheetNames: string[];
  activeSheetName: string;
  sheets: Record<string, {
    rawRows: any[][];
    profile: SheetProfile;
    records: Record<string, any>[];
  }>;
}
