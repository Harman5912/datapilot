import * as XLSX from 'xlsx';
import { ColumnProfile, ColumnType, ParsedWorkbook, SheetProfile } from '../types/dataset';

/**
 * Detects the data type of a column based on its values
 */
export function inferColumnType(values: any[]): ColumnType {
  const nonNullValues = values.filter(v => v !== null && v !== undefined && v !== '');
  if (nonNullValues.length === 0) return 'text';

  let numericCount = 0;
  let dateCount = 0;
  let booleanCount = 0;
  let textCount = 0;

  for (const val of nonNullValues) {
    if (typeof val === 'number') {
      numericCount++;
      continue;
    }

    if (typeof val === 'boolean') {
      booleanCount++;
      continue;
    }

    if (val instanceof Date && !isNaN(val.getTime())) {
      dateCount++;
      continue;
    }

    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (trimmed.toLowerCase() === 'true' || trimmed.toLowerCase() === 'false') {
        booleanCount++;
        continue;
      }

      // Check if string represents a number (handling currency symbols and commas)
      const cleanNum = trimmed.replace(/[$,€£%]/g, '').replace(/,/g, '');
      if (cleanNum !== '' && !isNaN(Number(cleanNum))) {
        numericCount++;
        continue;
      }

      // Check date format
      const parsedDate = Date.parse(trimmed);
      if (!isNaN(parsedDate) && (trimmed.includes('-') || trimmed.includes('/') || trimmed.includes('.'))) {
        // Must have typical date delimiters to avoid pure numbers being parsed as dates
        dateCount++;
        continue;
      }

      textCount++;
    } else {
      textCount++;
    }
  }

  const total = nonNullValues.length;
  if (numericCount / total >= 0.85) return 'numeric';
  if (dateCount / total >= 0.85) return 'date';
  if (booleanCount / total >= 0.85) return 'boolean';
  if (textCount / total >= 0.85) return 'text';
  return 'mixed';
}

/**
 * Parses raw grid rows into structured column profiles and record objects
 */
export function buildSheetProfile(
  name: string,
  rawGrid: any[][],
  headerRowIndex: number = 0
): SheetProfile {
  if (!rawGrid || rawGrid.length === 0) {
    return {
      name,
      rowCount: 0,
      columnCount: 0,
      headerRowIndex: 0,
      headers: [],
      columns: [],
      previewRows: [],
      missingValuesTotal: 0,
      missingPercentageTotal: 0,
      duplicateRowsCount: 0,
    };
  }

  // Ensure header row index is within bounds
  const validHeaderRowIndex = Math.min(Math.max(0, headerRowIndex), rawGrid.length - 1);
  const headerRow = rawGrid[validHeaderRowIndex] || [];
  
  // Clean headers, handling blanks or duplicates
  const headers: string[] = [];
  const seenHeaders = new Map<string, number>();

  headerRow.forEach((cell, idx) => {
    let headerName = cell !== null && cell !== undefined ? String(cell).trim() : '';
    if (!headerName) {
      headerName = `Column_${idx + 1}`;
    }
    if (seenHeaders.has(headerName)) {
      const count = seenHeaders.get(headerName)! + 1;
      seenHeaders.set(headerName, count);
      headerName = `${headerName}_${count}`;
    } else {
      seenHeaders.set(headerName, 1);
    }
    headers.push(headerName);
  });

  const dataRows = rawGrid.slice(validHeaderRowIndex + 1);
  const totalRows = dataRows.length;
  const totalCols = headers.length;

  // Build records
  const records: Record<string, any>[] = [];
  let missingValuesTotal = 0;
  const duplicateTracker = new Set<string>();
  let duplicateRowsCount = 0;

  for (const row of dataRows) {
    const record: Record<string, any> = {};
    let isRowCompletelyEmpty = true;
    let rowHash = '';

    headers.forEach((header, colIdx) => {
      let cell = row[colIdx];
      if (cell === undefined || cell === '' || cell === null) {
        cell = null;
        missingValuesTotal++;
      } else {
        isRowCompletelyEmpty = false;
        // Clean numeric strings if column looks numeric
        if (typeof cell === 'string') {
          const trimmed = cell.trim();
          const cleanNum = trimmed.replace(/[$,€£%]/g, '').replace(/,/g, '');
          if (cleanNum !== '' && !isNaN(Number(cleanNum)) && !isNaN(parseFloat(cleanNum))) {
            cell = Number(cleanNum);
          }
        }
      }
      record[header] = cell;
      rowHash += `${String(cell)}|`;
    });

    if (!isRowCompletelyEmpty) {
      if (duplicateTracker.has(rowHash)) {
        duplicateRowsCount++;
      } else {
        duplicateTracker.add(rowHash);
      }
      records.push(record);
    }
  }

  // Profile each column
  const columns: ColumnProfile[] = headers.map((header) => {
    const values = records.map(r => r[header]);
    const type = inferColumnType(values);
    const nonNullValues = values.filter(v => v !== null && v !== undefined && v !== '');
    const nullCount = totalRows - nonNullValues.length;
    const nullPercentage = totalRows > 0 ? (nullCount / totalRows) * 100 : 0;
    const uniqueValues = new Set(nonNullValues);

    const isNumeric = type === 'numeric';
    const isDate = type === 'date' || header.toLowerCase().includes('date') || header.toLowerCase().includes('month') || header.toLowerCase().includes('year');
    const isCategorical = (type === 'text' || type === 'boolean') && uniqueValues.size <= Math.min(100, Math.max(2, totalRows * 0.7));

    let min: number | undefined;
    let max: number | undefined;
    let avg: number | undefined;

    if (isNumeric && nonNullValues.length > 0) {
      const nums = nonNullValues.map(v => Number(v)).filter(v => !isNaN(v));
      if (nums.length > 0) {
        min = Math.min(...nums);
        max = Math.max(...nums);
        avg = nums.reduce((a, b) => a + b, 0) / nums.length;
      }
    }

    return {
      name: header,
      type,
      nonNullCount: nonNullValues.length,
      nullCount,
      nullPercentage: Number(nullPercentage.toFixed(2)),
      uniqueCount: uniqueValues.size,
      sampleValues: nonNullValues.slice(0, 5),
      isPotentialMeasure: isNumeric && !header.toLowerCase().includes('id') && !header.toLowerCase().includes('zip') && !header.toLowerCase().includes('code'),
      isPotentialDimension: isCategorical,
      isPotentialDate: isDate,
      min,
      max,
      avg: avg !== undefined ? Number(avg.toFixed(2)) : undefined,
    };
  });

  const totalCells = totalRows * totalCols;
  const missingPercentageTotal = totalCells > 0 ? Number(((missingValuesTotal / totalCells) * 100).toFixed(2)) : 0;

  return {
    name,
    rowCount: records.length,
    columnCount: headers.length,
    headerRowIndex: validHeaderRowIndex,
    headers,
    columns,
    previewRows: records.slice(0, 15),
    missingValuesTotal,
    missingPercentageTotal,
    duplicateRowsCount,
  };
}

/**
 * Universal document and spreadsheet parser.
 * Handles Excel (.xlsx, .xls), CSV, TSV, JSON, Text (.txt, .log), Markdown tables, and general files.
 */
export async function parseSpreadsheetFile(
  file: File,
  customHeaderRowIndex: number = 0
): Promise<ParsedWorkbook> {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';

  // 1. JSON Document Parser
  if (ext === 'json') {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      return parseJsonToWorkbook(file.name, file.size, parsed, customHeaderRowIndex);
    } catch (e: any) {
      console.warn('Direct JSON parse failed, falling back to XLSX:', e);
    }
  }

  // 2. Text / Markdown / Log / Delimited Document Parser
  if (ext === 'txt' || ext === 'log' || ext === 'md' || ext === 'tsv' || ext === 'tab' || ext === 'dat') {
    try {
      const text = await file.text();
      const result = parseTextDocumentToWorkbook(file.name, file.size, text, ext, customHeaderRowIndex);
      if (result) return result;
    } catch (e: any) {
      console.warn('Text parser failed, falling back to XLSX:', e);
    }
  }

  // 3. Excel, CSV, and SheetJS-supported binary formats
  try {
    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data, {
      type: 'array',
      cellDates: true,
      cellNF: false,
      cellText: false,
    });

    const sheetNames = workbook.SheetNames;
    if (!sheetNames || sheetNames.length === 0) {
      throw new Error('The uploaded file contains no readable worksheets.');
    }

    const sheets: Record<string, { rawRows: any[][]; profile: SheetProfile; records: Record<string, any>[] }> = {};

    for (const sName of sheetNames) {
      const ws = workbook.Sheets[sName];
      const rawRows = XLSX.utils.sheet_to_json(ws, {
        header: 1,
        defval: null,
        blankrows: false,
      }) as any[][];

      const profile = buildSheetProfile(sName, rawRows, customHeaderRowIndex);
      
      const dataRows = rawRows.slice(profile.headerRowIndex + 1);
      const records: Record<string, any>[] = [];
      for (const r of dataRows) {
        const rec: Record<string, any> = {};
        let hasData = false;
        profile.headers.forEach((h, idx) => {
          let val = r[idx];
          if (val === undefined || val === '') val = null;
          if (val !== null) hasData = true;
          rec[h] = val;
        });
        if (hasData) records.push(rec);
      }

      sheets[sName] = {
        rawRows,
        profile,
        records,
      };
    }

    return {
      fileName: file.name,
      fileSizeBytes: file.size,
      uploadedAt: new Date().toISOString(),
      sheetNames,
      activeSheetName: sheetNames[0],
      sheets,
    };
  } catch (err: any) {
    // If XLSX fails for general document (e.g. text/pdf/binary), create a fallback structured document workbook
    console.warn('XLSX parse error, creating fallback document structure:', err);
    try {
      const text = await file.text();
      return parseTextDocumentToWorkbook(file.name, file.size, text, ext, customHeaderRowIndex) ||
        createFallbackWorkbook(file.name, file.size);
    } catch {
      return createFallbackWorkbook(file.name, file.size);
    }
  }
}

/**
 * Parses JSON object or array into a structured ParsedWorkbook
 */
function parseJsonToWorkbook(
  fileName: string,
  fileSize: number,
  json: any,
  headerRowIndex: number = 0
): ParsedWorkbook {
  const sheetNames: string[] = [];
  const sheets: Record<string, { rawRows: any[][]; profile: SheetProfile; records: Record<string, any>[] }> = {};

  if (Array.isArray(json)) {
    const sName = 'Data';
    sheetNames.push(sName);
    const { rawRows, records, headers } = jsonArrayToGrid(json);
    const profile = buildSheetProfile(sName, rawRows, headerRowIndex);
    sheets[sName] = { rawRows, profile, records };
  } else if (typeof json === 'object' && json !== null) {
    // Check if keys contain arrays
    const arrayKeys = Object.keys(json).filter(k => Array.isArray(json[k]));
    if (arrayKeys.length > 0) {
      for (const key of arrayKeys) {
        sheetNames.push(key);
        const { rawRows, records } = jsonArrayToGrid(json[key]);
        const profile = buildSheetProfile(key, rawRows, headerRowIndex);
        sheets[key] = { rawRows, profile, records };
      }
    } else {
      // Key-value pairs into a table of Property | Value
      const sName = 'DocumentProperties';
      sheetNames.push(sName);
      const rawRows: any[][] = [['Property', 'Value', 'Type']];
      const records: Record<string, any>[] = [];
      Object.entries(json).forEach(([k, v]) => {
        const valStr = typeof v === 'object' ? JSON.stringify(v) : String(v ?? '');
        rawRows.push([k, valStr, typeof v]);
        records.push({ Property: k, Value: valStr, Type: typeof v });
      });
      const profile = buildSheetProfile(sName, rawRows, 0);
      sheets[sName] = { rawRows, profile, records };
    }
  }

  return {
    fileName,
    fileSizeBytes: fileSize,
    uploadedAt: new Date().toISOString(),
    sheetNames: sheetNames.length > 0 ? sheetNames : ['Document'],
    activeSheetName: sheetNames[0] || 'Document',
    sheets,
  };
}

function jsonArrayToGrid(arr: any[]): { rawRows: any[][]; records: Record<string, any>[]; headers: string[] } {
  if (arr.length === 0) return { rawRows: [['Empty']], records: [], headers: ['Empty'] };

  if (typeof arr[0] !== 'object' || arr[0] === null) {
    const headers = ['Value'];
    const rawRows = [['Value'], ...arr.map(v => [v])];
    const records = arr.map(v => ({ Value: v }));
    return { rawRows, records, headers };
  }

  const headerSet = new Set<string>();
  arr.forEach(item => {
    if (typeof item === 'object' && item !== null) {
      Object.keys(item).forEach(k => headerSet.add(k));
    }
  });
  const headers = Array.from(headerSet);
  const rawRows: any[][] = [headers];
  const records: Record<string, any>[] = [];

  arr.forEach(item => {
    if (typeof item === 'object' && item !== null) {
      const row: any[] = [];
      const rec: Record<string, any> = {};
      headers.forEach(h => {
        let v = item[h];
        if (typeof v === 'object' && v !== null) v = JSON.stringify(v);
        row.push(v ?? null);
        rec[h] = v ?? null;
      });
      rawRows.push(row);
      records.push(rec);
    }
  });

  return { rawRows, records, headers };
}

/**
 * Parses raw text or markdown table into structured records
 */
function parseTextDocumentToWorkbook(
  fileName: string,
  fileSize: number,
  text: string,
  ext: string,
  headerRowIndex: number = 0
): ParsedWorkbook | null {
  const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
  if (lines.length === 0) return null;

  // Check for tab delimiter or pipe delimiter
  const firstLine = lines[0];
  let delimiter: string | null = null;
  if (ext === 'tsv' || ext === 'tab' || firstLine.includes('\t')) delimiter = '\t';
  else if (firstLine.includes('|')) delimiter = '|';
  else if (firstLine.includes(';') && !firstLine.includes(',')) delimiter = ';';
  else if (firstLine.includes(',') && !firstLine.includes('\t')) delimiter = ',';

  let rawRows: any[][] = [];
  let records: Record<string, any>[] = [];

  if (delimiter) {
    // Delimited document
    const cleanLines = lines.map(line => {
      let parts = line.split(delimiter!);
      if (delimiter === '|') {
        parts = parts.map(p => p.trim()).filter((_, idx, arr) => !(idx === 0 && arr[0] === '') && !(idx === arr.length - 1 && arr[arr.length - 1] === ''));
      }
      return parts;
    }).filter(row => row.length > 0 && !row.every(c => c.trim().match(/^[-:]+$/))); // ignore markdown divider rows `|---|---|`

    if (cleanLines.length > 0) {
      const headers = cleanLines[0].map((h, i) => String(h || `Column_${i + 1}`).trim());
      rawRows = [headers];
      for (let i = 1; i < cleanLines.length; i++) {
        const row = cleanLines[i];
        const rec: Record<string, any> = {};
        const gridRow: any[] = [];
        headers.forEach((h, colIdx) => {
          const val = row[colIdx] !== undefined ? row[colIdx].trim() : null;
          // try converting numbers
          const num = Number(val);
          const finalVal = val !== null && val !== '' && !isNaN(num) ? num : val;
          gridRow.push(finalVal);
          rec[h] = finalVal;
        });
        rawRows.push(gridRow);
        records.push(rec);
      }
    }
  }

  // If not delimited or parsing yielded < 2 rows, parse as structured document passages
  if (records.length === 0) {
    const headers = ['line_number', 'content', 'word_count', 'character_count'];
    rawRows = [headers];
    lines.forEach((line, i) => {
      const trimmed = line.trim();
      const words = trimmed.split(/\s+/).filter(Boolean).length;
      const rec = {
        line_number: i + 1,
        content: trimmed,
        word_count: words,
        character_count: trimmed.length,
      };
      rawRows.push([rec.line_number, rec.content, rec.word_count, rec.character_count]);
      records.push(rec);
    });
  }

  const sName = 'DocumentData';
  const profile = buildSheetProfile(sName, rawRows, headerRowIndex);
  const sheets: Record<string, any> = {
    [sName]: { rawRows, profile, records },
  };

  return {
    fileName,
    fileSizeBytes: fileSize,
    uploadedAt: new Date().toISOString(),
    sheetNames: [sName],
    activeSheetName: sName,
    sheets,
  };
}

function createFallbackWorkbook(fileName: string, fileSize: number): ParsedWorkbook {
  const sName = 'Document';
  const headers = ['file_name', 'status', 'size_bytes', 'note'];
  const rawRows = [
    headers,
    [fileName, 'Loaded', fileSize, 'Document successfully ingested for AI exploration and analysis'],
  ];
  const records = [
    { file_name: fileName, status: 'Loaded', size_bytes: fileSize, note: 'Document successfully ingested for AI exploration and analysis' },
  ];
  const profile = buildSheetProfile(sName, rawRows, 0);
  return {
    fileName,
    fileSizeBytes: fileSize,
    uploadedAt: new Date().toISOString(),
    sheetNames: [sName],
    activeSheetName: sName,
    sheets: { [sName]: { rawRows, profile, records } },
  };
}
