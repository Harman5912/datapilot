import React, { useState } from 'react';
import { NodeProps } from '@xyflow/react';
import { Lightbulb, ChevronDown, ChevronUp, TrendingUp, TrendingDown, AlertTriangle, Info } from 'lucide-react';
import { WorkspaceWindow } from '../WorkspaceWindow';
import { useDataPilot } from '../../context/DataPilotContext';
import { ReportFinding } from '../../types/report';

const IMPORTANCE_STYLES: Record<string, { bg: string; color: string; icon: any }> = {
  Critical: { bg: 'rgba(239,68,68,0.15)', color: '#EF4444', icon: AlertTriangle },
  High: { bg: 'rgba(214,179,106,0.15)', color: '#D6B36A', icon: TrendingUp },
  Moderate: { bg: 'rgba(16,185,129,0.15)', color: '#10B981', icon: Info },
  Informational: { bg: 'rgba(146,153,165,0.1)', color: '#9299A5', icon: Info },
};

const CATEGORY_ICONS: Record<string, any> = {
  positive_trend: TrendingUp,
  negative_trend: TrendingDown,
  anomaly: AlertTriangle,
  pattern: Info,
  risk: AlertTriangle,
};

export function InsightsWindowNode({ data }: { data: any }) {
  const { activeReport } = useDataPilot();
  const findings = activeReport?.findings || [];
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('All');

  const filters = ['All', 'Critical', 'High', 'Moderate', 'Informational'];
  const filtered = filter === 'All' ? findings : findings.filter(f => f.importance === filter);

  return (
    <WorkspaceWindow
      windowId="insights"
      title="AI Insights"
      icon={<Lightbulb size={13} />}
      accentColor="#F59E0B"
      minimized={data.minimized}
      onMinimize={data.onMinimize}
      onClose={data.onClose}
      onFocus={data.onFocus}
      defaultWidth={460}
      defaultHeight={460}
    >
      {!findings.length ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, color: '#9299A5' }}>
          <Lightbulb size={28} strokeWidth={1} />
          <p style={{ fontSize: 12 }}>Run analysis to discover insights</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          {/* Summary + filter */}
          <div style={{ padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <span style={{ fontSize: 11, color: '#D6B36A', fontWeight: 700 }}>{findings.length} insights found</span>
            <span style={{ flex: 1 }} />
            {filters.map(f => (
              <button key={f} className="nodrag" onClick={() => setFilter(f)} style={{
                padding: '2px 8px', borderRadius: 4, border: 'none', fontSize: 10, cursor: 'pointer',
                background: filter === f ? 'rgba(214,179,106,0.15)' : 'transparent',
                color: filter === f ? '#D6B36A' : '#9299A5',
              }}>{f}</button>
            ))}
          </div>

          {/* Findings */}
          <div style={{ flex: 1, overflow: 'auto', padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 8 }} className="nodrag">
            {filtered.map((f: ReportFinding) => {
              const style = IMPORTANCE_STYLES[f.importance] || IMPORTANCE_STYLES.Informational;
              const isOpen = expanded === f.id;
              const Icon = style.icon;
              return (
                <div key={f.id} style={{ background: '#0E1318', borderRadius: 8, border: `1px solid ${style.color}22`, overflow: 'hidden' }}>
                  <button
                    className="nodrag"
                    onClick={() => setExpanded(isOpen ? null : f.id)}
                    style={{ width: '100%', padding: '10px 12px', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'flex-start', gap: 8 }}
                  >
                    <Icon size={13} color={style.color} style={{ marginTop: 1, flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: '#F4F0E8' }}>{f.title}</span>
                        <span style={{ fontSize: 9, fontWeight: 700, padding: '1px 5px', borderRadius: 3, background: style.bg, color: style.color }}>{f.importance.toUpperCase()}</span>
                        <span style={{ fontSize: 10, color: '#9299A5', marginLeft: 'auto' }}>{f.confidenceScore}% confidence</span>
                      </div>
                      <p style={{ fontSize: 11, color: '#9299A5', margin: 0, lineHeight: 1.4 }}>{f.supportingMetric}</p>
                    </div>
                    {isOpen ? <ChevronUp size={12} color="#9299A5" /> : <ChevronDown size={12} color="#9299A5" />}
                  </button>

                  {isOpen && (
                    <div style={{ padding: '0 12px 12px 33px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                      <p style={{ fontSize: 11, color: '#9299A5', lineHeight: 1.6, marginBottom: 8, marginTop: 8 }}>{f.explanation}</p>
                      {f.suggestedAction && (
                        <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 6, padding: '8px 10px', fontSize: 11, color: '#10B981' }}>
                          💡 {f.suggestedAction}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </WorkspaceWindow>
  );
}
