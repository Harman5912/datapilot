import React from 'react';
import { NodeProps } from '@xyflow/react';
import { Layers, AlertCircle, CheckCircle } from 'lucide-react';
import { WorkspaceWindow } from '../WorkspaceWindow';
import { useDataPilot } from '../../context/DataPilotContext';

export function DataProfileWindowNode({ data }: { data: any }) {
  const { workbook } = useDataPilot();
  const sheet = workbook?.sheets[workbook.activeSheetName];
  const profile = sheet?.profile;

  return (
    <WorkspaceWindow
      windowId="dataProfile"
      title="Data Profile"
      icon={<Layers size={13} />}
      accentColor="#10B981"
      minimized={data.minimized}
      onMinimize={data.onMinimize}
      onClose={data.onClose}
      onFocus={data.onFocus}
      defaultWidth={460}
      defaultHeight={460}
    >
      {!profile ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, color: '#9299A5', fontSize: 12 }}>
          Upload data to see profile
        </div>
      ) : (
        <div style={{ flex: 1, overflow: 'auto', padding: '12px 14px' }} className="nodrag">
          {/* Overview KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 14 }}>
            {[
              { label: 'Rows', val: profile.rowCount.toLocaleString() },
              { label: 'Columns', val: profile.columnCount },
              { label: 'Missing', val: `${profile.missingPercentageTotal.toFixed(1)}%` },
            ].map(k => (
              <div key={k.label} style={{ background: '#0E1318', borderRadius: 7, padding: '10px 12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#F4F0E8' }}>{k.val}</div>
                <div style={{ fontSize: 10, color: '#9299A5', marginTop: 2 }}>{k.label}</div>
              </div>
            ))}
          </div>

          {/* Type distribution */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#9299A5', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>Column Types</div>
            <TypeBar columns={profile.columns} />
          </div>

          {/* Column list */}
          <div style={{ fontSize: 10, fontWeight: 700, color: '#9299A5', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>Columns</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {profile.columns.map((col) => {
              const missRatio = col.nullPercentage / 100;
              return (
                <div key={col.name} style={{ background: '#0E1318', borderRadius: 6, padding: '8px 10px', border: '1px solid rgba(255,255,255,0.04)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <span style={{ fontSize: 10, fontFamily: 'monospace', color: '#F4F0E8', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{col.name}</span>
                    <TypeBadge type={col.type} />
                    {col.nullPercentage > 20 ? <AlertCircle size={11} color="#EF4444" /> : <CheckCircle size={11} color="#10B981" />}
                  </div>
                  {/* Missing bar */}
                  <div style={{ height: 3, background: 'rgba(255,255,255,0.08)', borderRadius: 2 }}>
                    <div style={{ height: '100%', width: `${100 - col.nullPercentage}%`, background: col.nullPercentage > 20 ? '#EF4444' : '#10B981', borderRadius: 2 }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 3, fontSize: 9, color: '#9299A5' }}>
                    <span>{col.uniqueCount} unique</span>
                    <span>{col.nullPercentage.toFixed(1)}% missing</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </WorkspaceWindow>
  );
}

function TypeBar({ columns }: { columns: any[] }) {
  const counts = columns.reduce((acc, c) => { acc[c.type] = (acc[c.type] || 0) + 1; return acc; }, {} as Record<string, number>);
  const total = columns.length;
  const colors: Record<string, string> = { numeric: '#D6B36A', text: '#10B981', date: '#6366F1', boolean: '#8B5CF6', mixed: '#9299A5' };
  return (
    <div>
      <div style={{ display: 'flex', height: 10, borderRadius: 5, overflow: 'hidden', gap: 1 }}>
        {Object.entries(counts).map(([type, count]) => (
          <div key={type} style={{ flex: count as number, background: colors[type] || '#9299A5' }} />
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 6, flexWrap: 'wrap' }}>
        {Object.entries(counts).map(([type, count]) => (
          <span key={type} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: '#9299A5' }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: colors[type] || '#9299A5', display: 'inline-block' }} />
            {type} ({String(count)})
          </span>
        ))}
      </div>
    </div>
  );
}

function TypeBadge({ type }: { type: string }) {
  const colors: Record<string, { bg: string; color: string }> = {
    numeric: { bg: 'rgba(214,179,106,0.15)', color: '#D6B36A' },
    text: { bg: 'rgba(16,185,129,0.15)', color: '#10B981' },
    date: { bg: 'rgba(99,102,241,0.15)', color: '#6366F1' },
    boolean: { bg: 'rgba(139,92,246,0.15)', color: '#8B5CF6' },
    mixed: { bg: 'rgba(146,153,165,0.15)', color: '#9299A5' },
  };
  const c = colors[type] || colors.mixed;
  return (
    <span style={{ fontSize: 9, fontWeight: 700, padding: '1px 5px', borderRadius: 3, background: c.bg, color: c.color, letterSpacing: '0.03em' }}>
      {type.toUpperCase()}
    </span>
  );
}
