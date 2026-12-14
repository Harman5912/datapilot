import React, { useRef, useEffect } from 'react';
import { NodeProps } from '@xyflow/react';
import { Activity, CheckCircle, XCircle, Loader, Clock, Cpu } from 'lucide-react';
import { WorkspaceWindow } from '../WorkspaceWindow';
import { useDataPilot } from '../../context/DataPilotContext';
import { ActivityLogItem } from '../../types/agent';

const LEVEL_STYLES: Record<string, { color: string; icon: any }> = {
  info: { color: '#9299A5', icon: null },
  success: { color: '#10B981', icon: CheckCircle },
  warning: { color: '#D6B36A', icon: null },
  error: { color: '#EF4444', icon: XCircle },
};

const STAGE_ORDER = ['inspecting', 'understanding', 'planning', 'executing', 'interpreting', 'verifying', 'completed'];

export function MissionLogWindowNode({ data }: { data: any }) {
  const { agentState, handleCancelAnalysis } = useDataPilot();
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [agentState.logs.length]);

  const isActive = !['idle', 'completed', 'failed', 'cancelled'].includes(agentState.stage);
  const stageIdx = STAGE_ORDER.indexOf(agentState.stage);

  return (
    <WorkspaceWindow
      windowId="missionLog"
      title="Mission Log"
      icon={<Activity size={13} />}
      accentColor="#D6B36A"
      minimized={data.minimized}
      onMinimize={data.onMinimize}
      onClose={data.onClose}
      onFocus={data.onFocus}
      defaultWidth={440}
      defaultHeight={460}
    >
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
        {/* Stage progress */}
        <div style={{ padding: '10px 12px', borderBottom: '1px solid rgba(255,255,255,0.05)', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            {isActive && <Loader size={12} color="#D6B36A" style={{ animation: 'spin 1s linear infinite' }} />}
            <span style={{ fontSize: 12, fontWeight: 700, color: '#F4F0E8' }}>{agentState.stageLabel}</span>
            {agentState.elapsedSeconds > 0 && (
              <span style={{ fontSize: 10, color: '#9299A5', marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 3 }}>
                <Clock size={10} />{agentState.elapsedSeconds}s
              </span>
            )}
          </div>

          {/* Progress bar */}
          <div style={{ height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{
              height: '100%', background: 'linear-gradient(90deg,#D6B36A,#E7C98A)',
              width: `${agentState.progressPercent}%`,
              borderRadius: 2, transition: 'width 0.5s ease',
            }} />
          </div>

          {/* Stage steps */}
          <div style={{ display: 'flex', gap: 2, marginTop: 8 }}>
            {STAGE_ORDER.filter(s => s !== 'completed').map((s, i) => {
              const done = stageIdx > i || agentState.stage === 'completed';
              const active = i === stageIdx;
              return (
                <div key={s} style={{ flex: 1, height: 2, borderRadius: 1, background: done ? '#D6B36A' : active ? '#D6B36A44' : 'rgba(255,255,255,0.08)', transition: 'background 0.3s' }} />
              );
            })}
          </div>
        </div>

        {/* Plan operations */}
        {agentState.plan?.operations?.length > 0 && (
          <div style={{ padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.05)', flexShrink: 0 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#9299A5', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>Operations ({agentState.completedOperations}/{agentState.totalOperations})</div>
            <div className="nodrag" style={{ display: 'flex', flexDirection: 'column', gap: 3, maxHeight: 100, overflow: 'auto' }}>
              {agentState.plan.operations.map((op) => (
                <div key={op.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10 }}>
                  {op.status === 'completed' ? <CheckCircle size={10} color="#10B981" /> :
                   op.status === 'running' ? <Loader size={10} color="#D6B36A" style={{ animation: 'spin 1s linear infinite' }} /> :
                   op.status === 'failed' ? <XCircle size={10} color="#EF4444" /> :
                   <div style={{ width: 10, height: 10, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.15)' }} />}
                  <span style={{ color: op.status === 'completed' ? '#10B981' : op.status === 'running' ? '#D6B36A' : op.status === 'failed' ? '#EF4444' : '#9299A5', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {op.tool.replace(/_/g, ' ')}
                  </span>
                  {op.executionTimeMs && <span style={{ color: '#9299A5' }}>{op.executionTimeMs}ms</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Activity log */}
        <div ref={logRef} style={{ flex: 1, overflow: 'auto', padding: '8px 12px', fontFamily: 'monospace', fontSize: 11 }} className="nodrag">
          {agentState.logs.length === 0 ? (
            <div style={{ color: '#9299A5', textAlign: 'center', marginTop: 20 }}>
              <Cpu size={20} strokeWidth={1} style={{ margin: '0 auto 6px', display: 'block' }} />
              Waiting for mission start...
            </div>
          ) : (
            agentState.logs.map((log: ActivityLogItem) => {
              const s = LEVEL_STYLES[log.level] || LEVEL_STYLES.info;
              return (
                <div key={log.id} style={{ display: 'flex', gap: 6, marginBottom: 4, lineHeight: 1.4 }}>
                  <span style={{ color: '#9299A5', fontSize: 9, whiteSpace: 'nowrap', marginTop: 2 }}>
                    {(() => {
                      if (!log.timestamp) return '';
                      const d = new Date(log.timestamp);
                      if (!isNaN(d.getTime())) {
                        return d.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
                      }
                      return String(log.timestamp);
                    })()}
                  </span>
                  <span style={{ color: s.color, flex: 1 }}>{log.message}</span>
                </div>
              );
            })
          )}
        </div>

        {/* Cancel */}
        {isActive && (
          <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.05)', flexShrink: 0 }}>
            <button className="nodrag" onClick={handleCancelAnalysis} style={{
              width: '100%', padding: '7px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 6, color: '#EF4444', fontSize: 11, cursor: 'pointer', fontWeight: 600,
            }}>
              Cancel Mission
            </button>
          </div>
        )}
      </div>
    </WorkspaceWindow>
  );
}
