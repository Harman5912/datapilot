import React, { useState, useMemo } from 'react';
import { NodeProps } from '@xyflow/react';
import { Database, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { WorkspaceWindow } from '../WorkspaceWindow';
import { useDataPilot } from '../../context/DataPilotContext';

const PAGE_SIZE = 25;

export function ExcelWindowNode({ data }: { data: any }) {
  const { workbook, handleSelectSheet } = useDataPilot();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const sheet = workbook?.sheets[workbook.activeSheetName];
  const headers = sheet?.profile.headers || [];
  const rawRecords = sheet?.records || [];

  const filtered = useMemo(() => {
    if (!search.trim()) return rawRecords;
    const q = search.toLowerCase();
    return rawRecords.filter(r => Object.values(r).some(v => String(v).toLowerCase().includes(q)));
  }, [rawRecords, search]);

  const sorted = useMemo(() => {
    if (!sortCol) return filtered;
    return [...filtered].sort((a, b) => {
      const av = a[sortCol], bv = b[sortCol];
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortCol, sortDir]);

  const pageData = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);

  const toggleSort = (col: string) => {
    if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortCol(col); setSortDir('asc'); }
    setPage(0);
  };

  return (
    <WorkspaceWindow
      windowId="excel"
      title={workbook ? `📊 ${workbook.fileName} — ${workbook.activeSheetName}` : 'Spreadsheet'}
      icon={<Database size={13} />}
      minimized={data.minimized}
      onMinimize={data.onMinimize}
      onClose={data.onClose}
      onFocus={data.onFocus}
      defaultWidth={780}
      defaultHeight={460}
    >
      {!workbook ? (
        <EmptyState />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
          {/* Sheet tabs */}
          {workbook.sheetNames.length > 1 && (
            <div style={{ display: 'flex', gap: 2, padding: '6px 12px', borderBottom: '1px solid rgba(255,255,255,0.05)', background: '#0E1318', flexShrink: 0 }}>
              {workbook.sheetNames.map(name => (
                <button
                  key={name}
                  className="nodrag"
                  onClick={() => handleSelectSheet(name)}
                  style={{
                    padding: '3px 10px', borderRadius: 4, border: 'none', fontSize: 11, cursor: 'pointer',
                    background: name === workbook.activeSheetName ? 'rgba(214,179,106,0.15)' : 'transparent',
                    color: name === workbook.activeSheetName ? '#D6B36A' : '#9299A5',
                    fontWeight: name === workbook.activeSheetName ? 700 : 400,
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
          )}

          {/* Search + Stats */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.05)', flexShrink: 0 }}>
            <div style={{ position: 'relative', flex: 1, maxWidth: 220 }}>
              <Search size={11} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: '#9299A5' }} />
              <input
                className="nodrag"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(0); }}
                placeholder="Search rows..."
                style={{
                  width: '100%', background: '#0B0D10', border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 6, padding: '4px 8px 4px 26px', color: '#F4F0E8', fontSize: 11,
                  outline: 'none', boxSizing: 'border-box',
                }}
              />
            </div>
            <span style={{ fontSize: 10, color: '#9299A5', marginLeft: 'auto' }}>
              {filtered.length.toLocaleString()} rows · {headers.length} cols
            </span>
          </div>

          {/* Table */}
          <div style={{ flex: 1, overflow: 'auto' }} className="nodrag">
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
              <thead style={{ position: 'sticky', top: 0, background: '#0F1419', zIndex: 1 }}>
                <tr>
                  <th style={thStyle}>#</th>
                  {headers.map(h => (
                    <th key={h} style={{ ...thStyle, cursor: 'pointer' }} onClick={() => toggleSort(h)}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        {h}
                        {sortCol === h && <span style={{ color: '#D6B36A', fontSize: 9 }}>{sortDir === 'asc' ? '▲' : '▼'}</span>}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageData.map((row, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ ...tdStyle, color: '#9299A5', fontFamily: 'monospace' }}>{page * PAGE_SIZE + i + 1}</td>
                    {headers.map(h => (
                      <td key={h} style={tdStyle} title={String(row[h] ?? '')}>
                        <span style={{ display: 'block', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {row[h] == null ? <span style={{ color: '#9299A533' }}>—</span> : String(row[h])}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '6px 12px', borderTop: '1px solid rgba(255,255,255,0.05)', flexShrink: 0 }}>
              <button disabled={page === 0} onClick={() => setPage(p => p - 1)} style={pageBtnStyle}><ChevronLeft size={12} /></button>
              <span style={{ fontSize: 11, color: '#9299A5' }}>Page {page + 1} of {totalPages}</span>
              <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)} style={pageBtnStyle}><ChevronRight size={12} /></button>
            </div>
          )}
        </div>
      )}
    </WorkspaceWindow>
  );
}

function EmptyState() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: 8, color: '#9299A5' }}>
      <Database size={28} strokeWidth={1} />
      <p style={{ fontSize: 12 }}>Upload a spreadsheet to explore data</p>
    </div>
  );
}

const thStyle: React.CSSProperties = {
  padding: '7px 10px', textAlign: 'left', fontWeight: 600, fontSize: 10,
  color: '#9299A5', borderBottom: '1px solid rgba(255,255,255,0.06)',
  whiteSpace: 'nowrap', letterSpacing: '0.03em', textTransform: 'uppercase',
};
const tdStyle: React.CSSProperties = { padding: '5px 10px', color: '#F4F0E8', fontSize: 11 };
const pageBtnStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 4, padding: '3px 6px', cursor: 'pointer', color: '#9299A5', display: 'flex',
};
