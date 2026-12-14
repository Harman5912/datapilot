import React, { useState, useEffect, useRef } from 'react';
import { NodeProps } from '@xyflow/react';
import { Terminal, Play, ChevronRight, Clock } from 'lucide-react';
import { WorkspaceWindow } from '../WorkspaceWindow';
import { useDataPilot } from '../../context/DataPilotContext';
import { loadDatasetIntoSQL, executeSQL, getCurrentTableName, SAMPLE_QUERIES } from '../../services/sqlEngine';

interface QueryHistoryItem { sql: string; rowCount: number; time: number; }

export function SQLWindowNode({ data }: { data: any }) {
  const { workbook } = useDataPilot();
  const [sql, setSql] = useState('');
  const [results, setResults] = useState<{ rows: any[]; columns: string[]; error?: string; rowCount: number } | null>(null);
  const [running, setRunning] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [tableName, setTableName] = useState('');
  const [history, setHistory] = useState<QueryHistoryItem[]>([]);
  const [execTime, setExecTime] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!workbook) return;
    const sheet = workbook.sheets[workbook.activeSheetName];
    if (!sheet?.records.length) return;

    const safeName = workbook.activeSheetName.replace(/[^a-zA-Z0-9_]/g, '_').replace(/^[0-9]/, '_') || 'dataset';
    setTableName(safeName);

    loadDatasetIntoSQL(safeName, sheet.records).then(res => {
      if (res.success) {
        setLoaded(true);
        setSql(`SELECT * FROM \`${safeName}\` LIMIT 50`);
      }
    });
  }, [workbook]);

  const runQuery = async () => {
    if (!sql.trim() || running) return;
    setRunning(true);
    const start = Date.now();
    const res = await executeSQL(sql);
    const elapsed = Date.now() - start;
    setExecTime(elapsed);
    setResults(res);
    if (!res.error) {
      setHistory(prev => [{ sql: sql.trim(), rowCount: res.rowCount, time: elapsed }, ...prev.slice(0, 9)]);
    }
    setRunning(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runQuery(); }
  };

  const samples = SAMPLE_QUERIES(tableName);

  return (
    <WorkspaceWindow
      windowId="sql"
      title="SQL Lab"
      icon={<Terminal size={13} />}
      accentColor="#6366F1"
      minimized={data.minimized}
      onMinimize={data.onMinimize}
      onClose={data.onClose}
      onFocus={data.onFocus}
      defaultWidth={780}
      defaultHeight={460}
    >
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left: editor + results */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Status bar */}
          <div style={{ padding: '5px 12px', background: '#0E1318', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            {loaded ? (
              <>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#10B981', display: 'inline-block' }} />
                <span style={{ fontSize: 10, color: '#9299A5', fontFamily: 'monospace' }}>Table: <span style={{ color: '#D6B36A' }}>{tableName}</span> · {workbook?.sheets[workbook.activeSheetName]?.records.length.toLocaleString()} rows</span>
              </>
            ) : (
              <span style={{ fontSize: 10, color: '#9299A5' }}>Upload data to run SQL queries</span>
            )}
            <span style={{ marginLeft: 'auto', fontSize: 10, color: '#9299A5' }}>Ctrl+Enter to run</span>
          </div>

          {/* Editor */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <textarea
              ref={textareaRef}
              className="nodrag"
              value={sql}
              onChange={e => setSql(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="SELECT * FROM `dataset` LIMIT 50"
              spellCheck={false}
              style={{
                width: '100%', minHeight: 100, maxHeight: 160,
                background: '#0A0D12', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.06)',
                padding: '10px 44px 10px 12px', color: '#F4F0E8',
                fontSize: 12, fontFamily: "'JetBrains Mono', monospace", lineHeight: 1.6,
                resize: 'vertical', outline: 'none', boxSizing: 'border-box',
              }}
            />
            <button
              className="nodrag"
              onClick={runQuery}
              disabled={!loaded || running}
              style={{
                position: 'absolute', top: 8, right: 8, width: 28, height: 28,
                background: running ? 'rgba(99,102,241,0.3)' : 'rgba(99,102,241,0.8)',
                border: 'none', borderRadius: 6, cursor: loaded ? 'pointer' : 'not-allowed',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Play size={12} color="white" fill={running ? 'transparent' : 'white'} />
            </button>
          </div>

          {/* Results */}
          <div style={{ flex: 1, overflow: 'auto' }} className="nodrag">
            {results ? (
              results.error ? (
                <div style={{ padding: '12px 14px', color: '#EF4444', fontSize: 11, fontFamily: 'monospace', background: 'rgba(239,68,68,0.05)', borderTop: '1px solid rgba(239,68,68,0.15)' }}>
                  ⚠ {results.error}
                </div>
              ) : (
                <>
                  <div style={{ padding: '5px 12px', background: '#0E1318', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: 10, color: '#9299A5', display: 'flex', gap: 12 }}>
                    <span style={{ color: '#10B981' }}>✓ {results.rowCount.toLocaleString()} rows returned</span>
                    <span><Clock size={9} style={{ display: 'inline', marginRight: 3 }} />{execTime}ms</span>
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
                    <thead style={{ position: 'sticky', top: 0, background: '#0F1419', zIndex: 1 }}>
                      <tr>
                        {results.columns.map(c => (
                          <th key={c} style={{ padding: '6px 10px', textAlign: 'left', fontSize: 10, fontWeight: 700, color: '#6366F1', borderBottom: '1px solid rgba(255,255,255,0.06)', whiteSpace: 'nowrap' }}>{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {results.rows.slice(0, 200).map((row, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                          {results.columns.map(c => (
                            <td key={c} style={{ padding: '4px 10px', color: '#F4F0E8', fontFamily: 'monospace', fontSize: 11, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {row[c] == null ? <span style={{ color: '#9299A533' }}>NULL</span> : String(row[c])}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: 6, padding: 24, color: '#9299A5', fontSize: 11 }}>
                <Terminal size={24} strokeWidth={1} />
                <p>Write a SQL query and press Ctrl+Enter</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: sidebar — samples + history */}
        <div className="nodrag" style={{ width: 170, borderLeft: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', flexShrink: 0, overflowY: 'auto' }}>
          <div style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: 10, fontWeight: 700, color: '#9299A5', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Samples</div>
          {samples.map((s, i) => (
            <button className="nodrag" key={i} onClick={() => setSql(s.sql)} style={{ padding: '7px 10px', background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.03)', cursor: 'pointer', textAlign: 'left', color: '#9299A5', fontSize: 11, display: 'flex', alignItems: 'center', gap: 5 }}>
              <ChevronRight size={10} color="#6366F1" />
              {s.label}
            </button>
          ))}
          {history.length > 0 && (
            <>
              <div style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: 10, fontWeight: 700, color: '#9299A5', letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: 8 }}>History</div>
              {history.map((h, i) => (
                <button key={i} onClick={() => setSql(h.sql)} style={{ padding: '6px 10px', background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.03)', cursor: 'pointer', textAlign: 'left', color: '#9299A5', fontSize: 10, overflow: 'hidden' }}>
                  <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.sql.slice(0, 40)}</div>
                  <div style={{ color: '#10B981', fontSize: 9, marginTop: 1 }}>{h.rowCount} rows · {h.time}ms</div>
                </button>
              ))}
            </>
          )}
        </div>
      </div>
    </WorkspaceWindow>
  );
}
