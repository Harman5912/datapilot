import React from 'react';
import { NodeProps } from '@xyflow/react';
import { ShieldCheck, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { WorkspaceWindow } from '../WorkspaceWindow';
import { useDataPilot } from '../../context/DataPilotContext';

export function DataQualityWindowNode({ data }: { data: any }) {
  const { activeReport } = useDataPilot();
  const dq = activeReport?.dataQuality;

  const healthColor = !dq ? '#9299A5' : dq.healthScore >= 80 ? '#10B981' : dq.healthScore >= 60 ? '#D6B36A' : '#EF4444';

  return (
    <WorkspaceWindow
      windowId="dataQuality"
      title="Data Quality"
      icon={<ShieldCheck size={13} />}
      accentColor="#10B981"
      minimized={data.minimized}
      onMinimize={data.onMinimize}
      onClose={data.onClose}
      onFocus={data.onFocus}
      defaultWidth={440}
      defaultHeight={460}
    >
      {!dq ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9299A5', fontSize: 12 }}>
          Run analysis to see data quality report
        </div>
      ) : (
        <div style={{ flex: 1, overflow: 'auto', padding: '14px' }} className="nodrag">
          {/* Health Score */}
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <div style={{ position: 'relative', width: 100, height: 100, margin: '0 auto 8px' }}>
              <svg viewBox="0 0 36 36" width={100} height={100}>
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none" stroke={healthColor} strokeWidth="3"
                  strokeDasharray={`${dq.healthScore}, 100`}
                  strokeLinecap="round" />
                <text x="18" y="20.5" textAnchor="middle" style={{ fill: healthColor, fontSize: '8px', fontWeight: 800 }}>
                  {dq.healthScore}
                </text>
              </svg>
            </div>
            <div style={{ fontSize: 12, color: '#9299A5' }}>Data Health Score</div>
          </div>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
            {[
              { label: 'Total Records', val: dq.totalRecords.toLocaleString(), color: '#F4F0E8' },
              { label: 'Total Columns', val: dq.totalColumns, color: '#F4F0E8' },
              { label: 'Missing Cells', val: dq.missingCells.toLocaleString(), color: dq.missingPercentage > 10 ? '#EF4444' : '#10B981' },
              { label: 'Duplicate Rows', val: dq.duplicateRows.toLocaleString(), color: dq.duplicateRows > 0 ? '#D6B36A' : '#10B981' },
            ].map(s => (
              <div key={s.label} style={{ background: '#0E1318', borderRadius: 7, padding: '10px 12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.val}</div>
                <div style={{ fontSize: 10, color: '#9299A5', marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Verification checks */}
          {activeReport?.verification?.checks?.length > 0 && (
            <>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#9299A5', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>Verification Checks</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 16 }}>
                {activeReport.verification.checks.map((c, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '7px 10px', background: '#0E1318', borderRadius: 6, border: '1px solid rgba(255,255,255,0.04)' }}>
                    {c.passed ? <CheckCircle size={12} color="#10B981" style={{ flexShrink: 0, marginTop: 1 }} /> : <XCircle size={12} color="#EF4444" style={{ flexShrink: 0, marginTop: 1 }} />}
                    <div>
                      <div style={{ fontSize: 11, color: '#F4F0E8', fontWeight: 600 }}>{c.criterion}</div>
                      <div style={{ fontSize: 10, color: '#9299A5', marginTop: 2 }}>{c.notes}</div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Column issues */}
          {dq.columnIssues?.length > 0 && (
            <>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#9299A5', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>Column Issues</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {dq.columnIssues.map((ci, i) => (
                  <div key={i} style={{ padding: '8px 10px', background: 'rgba(214,179,106,0.05)', border: '1px solid rgba(214,179,106,0.15)', borderRadius: 6 }}>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 3 }}>
                      <AlertTriangle size={11} color="#D6B36A" />
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#D6B36A', fontFamily: 'monospace' }}>{ci.column}</span>
                    </div>
                    <div style={{ fontSize: 10, color: '#9299A5' }}>{ci.issue}</div>
                    <div style={{ fontSize: 10, color: '#10B981', marginTop: 3 }}>→ {ci.recommendation}</div>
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
