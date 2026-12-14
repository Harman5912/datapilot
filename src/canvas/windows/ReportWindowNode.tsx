import React from 'react';
import { NodeProps } from '@xyflow/react';
import { FileText, Download, TrendingUp, TrendingDown, Award } from 'lucide-react';
import { WorkspaceWindow } from '../WorkspaceWindow';
import { useDataPilot } from '../../context/DataPilotContext';

export function ReportWindowNode({ data }: { data: any }) {
  const { activeReport, handleExportPdf, handleExportExcel } = useDataPilot();
  const report = activeReport;

  return (
    <WorkspaceWindow
      windowId="report"
      title="Executive Report"
      icon={<FileText size={13} />}
      accentColor="#D6B36A"
      minimized={data.minimized}
      onMinimize={data.onMinimize}
      onClose={data.onClose}
      onFocus={data.onFocus}
      defaultWidth={840}
      defaultHeight={580}
    >
      {!report ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9299A5', fontSize: 12 }}>
          Run analysis to generate report
        </div>
      ) : (
        <div style={{ flex: 1, overflow: 'auto', padding: '14px' }} className="nodrag">
          {/* Header */}
          <div style={{ marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <h2 style={{ fontSize: 15, fontWeight: 800, color: '#F4F0E8', marginBottom: 4 }}>{report.title}</h2>
            <p style={{ fontSize: 11, color: '#9299A5' }}>
              {report.fileName} · {report.totalRecordsAnalyzed.toLocaleString()} records · {new Date(report.createdAt).toLocaleDateString()}
            </p>
            <p style={{ fontSize: 10, color: '#D6B36A', marginTop: 4, fontStyle: 'italic' }}>"{report.objective}"</p>
          </div>

          {/* Export actions */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
            <button className="nodrag" onClick={handleExportPdf} style={{ flex: 1, padding: '7px', background: 'rgba(214,179,106,0.1)', border: '1px solid rgba(214,179,106,0.25)', borderRadius: 6, color: '#D6B36A', fontSize: 11, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
              <Download size={11} /> Export PDF
            </button>
            <button className="nodrag" onClick={handleExportExcel} style={{ flex: 1, padding: '7px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 6, color: '#10B981', fontSize: 11, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
              <Download size={11} /> Export Excel
            </button>
          </div>

          {/* Executive Summary */}
          <div style={{ background: '#0E1318', borderRadius: 8, padding: '12px 14px', marginBottom: 14, border: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#D6B36A', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>Executive Summary</div>
            <p style={{ fontSize: 12, color: '#F4F0E8', lineHeight: 1.7, margin: 0 }}>{report.executiveSummary}</p>
          </div>

          {/* KPIs */}
          {report.kpis?.length > 0 && (
            <>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#9299A5', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>Key Metrics</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8, marginBottom: 14 }}>
                {report.kpis.slice(0, 4).map(kpi => (
                  <div key={kpi.id} style={{ background: '#0E1318', borderRadius: 7, padding: '10px 12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ fontSize: 16, fontWeight: 800, color: '#F4F0E8' }}>{kpi.formattedValue}</div>
                    <div style={{ fontSize: 10, color: '#9299A5', marginTop: 2 }}>{kpi.label}</div>
                    {kpi.change && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginTop: 3, fontSize: 10, color: kpi.change.isPositive ? '#10B981' : '#EF4444' }}>
                        {kpi.change.direction === 'up' ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                        {kpi.change.direction === 'up' ? '+' : ''}{kpi.change.value.toFixed(1)}%
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Recommendations */}
          {report.recommendations?.length > 0 && (
            <>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#9299A5', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>Recommendations</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {report.recommendations.slice(0, 3).map(r => (
                  <div key={r.id} style={{ padding: '10px 12px', background: '#0E1318', borderRadius: 7, border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 4 }}>
                      <Award size={11} color="#D6B36A" />
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#F4F0E8' }}>{r.title}</span>
                      <span style={{ marginLeft: 'auto', fontSize: 9, padding: '1px 5px', borderRadius: 3, background: r.priority === 1 ? 'rgba(239,68,68,0.15)' : r.priority === 2 ? 'rgba(214,179,106,0.15)' : 'rgba(16,185,129,0.15)', color: r.priority === 1 ? '#EF4444' : r.priority === 2 ? '#D6B36A' : '#10B981' }}>P{r.priority}</span>
                    </div>
                    <p style={{ fontSize: 11, color: '#9299A5', margin: '0 0 4px 0' }}>{r.description}</p>
                    <div style={{ fontSize: 10, color: '#6366F1' }}>{r.timeframe}</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </WorkspaceWindow>
  );
}
