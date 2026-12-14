// In-browser SQL engine using AlaSQL
// Falls back to no-op if alasql is not available

let alasql: any = null;

async function getAlasql() {
  if (alasql) return alasql;
  try {
    const mod = await import('alasql');
    alasql = mod.default || mod;
    return alasql;
  } catch (e) {
    console.warn('AlaSQL not available:', e);
    return null;
  }
}

let currentTable = '';

export async function loadDatasetIntoSQL(
  tableName: string,
  records: Record<string, any>[]
): Promise<{ success: boolean; rowCount: number; columns: string[] }> {
  const sql = await getAlasql();
  if (!sql || !records.length) return { success: false, rowCount: 0, columns: [] };

  const safeName = tableName.replace(/[^a-zA-Z0-9_]/g, '_').replace(/^[0-9]/, '_');
  currentTable = safeName;

  try {
    // Drop existing table
    try { sql(`DROP TABLE IF EXISTS \`${safeName}\``); } catch {}
    
    // Create the table
    sql(`CREATE TABLE \`${safeName}\``);
    
    // Insert records in bulk
    sql(`INSERT INTO \`${safeName}\` SELECT * FROM ?`, [records]);

    const columns = Object.keys(records[0] || {});
    return { success: true, rowCount: records.length, columns };
  } catch (e: any) {
    console.error('SQL load error:', e);
    return { success: false, rowCount: 0, columns: [] };
  }
}

export async function executeSQL(query: string): Promise<{ rows: any[]; columns: string[]; error?: string; rowCount: number }> {
  const sql = await getAlasql();
  if (!sql) return { rows: [], columns: [], error: 'SQL engine not available', rowCount: 0 };

  const trimmed = query.trim();
  
  // Basic safety: allow only SELECT, WITH
  const upper = trimmed.toUpperCase();
  if (!upper.startsWith('SELECT') && !upper.startsWith('WITH')) {
    return { rows: [], columns: [], error: 'Only SELECT statements are allowed in DataPilot SQL Lab.', rowCount: 0 };
  }

  try {
    const result = sql(trimmed);
    const rows = Array.isArray(result) ? result : [];
    const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
    return { rows, columns, rowCount: rows.length };
  } catch (e: any) {
    return { rows: [], columns: [], error: e.message || 'SQL error', rowCount: 0 };
  }
}

export function getCurrentTableName(): string {
  return currentTable;
}

export function generateSchemaSQL(tableName: string, columns: string[]): string {
  return `-- Table: ${tableName}\n-- Columns: ${columns.join(', ')}\n\nSELECT * FROM \`${tableName}\` LIMIT 100`;
}

export const SAMPLE_QUERIES = (table: string) => [
  { label: 'Preview Data', sql: `SELECT * FROM \`${table}\` LIMIT 50` },
  { label: 'Row Count', sql: `SELECT COUNT(*) AS total_rows FROM \`${table}\`` },
  { label: 'Column Stats', sql: `SELECT COUNT(*) AS total_rows FROM \`${table}\`` },
  { label: 'Group By First Text Column', sql: `SELECT * FROM \`${table}\` LIMIT 25` },
];
