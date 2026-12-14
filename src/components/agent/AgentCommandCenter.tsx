import React, { useEffect, useRef } from 'react';
import {
  Activity,
  CheckCircle2,
  AlertCircle,
  Clock,
  StopCircle,
  Cpu,
  ShieldCheck,
  Search,
  Sparkles,
  FileText,
  TrendingUp,
  Layers,
  ArrowRight
} from 'lucide-react';
import { AgentExecutionState, AgentStage } from '../../types/agent';

interface AgentCommandCenterProps {
  state: AgentExecutionState;
  onCancel: () => void;
  onViewReport?: () => void;
}

export const AgentCommandCenter: React.FC<AgentCommandCenterProps> = ({
  state,
  onCancel,
  onViewReport,
}) => {
  const logContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [state.logs]);

  const stages: { key: AgentStage; label: string; icon: any }[] = [
    { key: 'inspecting', label: 'Inspecting Dataset', icon: Search },
    { key: 'understanding', label: 'Understanding Objective', icon: Sparkles },
    { key: 'planning', label: 'Developing Plan', icon: Layers },
    { key: 'executing', label: 'Executing Tools', icon: TrendingUp },
    { key: 'interpreting', label: 'Interpreting Findings', icon: Cpu },
    { key: 'verifying', label: 'Verifying Results', icon: ShieldCheck },
    { key: 'completed', label: 'Preparing Report', icon: FileText },
  ];

  const getStageIndex = (stage: AgentStage) => {
    const order: AgentStage[] = [
      'inspecting',
      'understanding',
      'planning',
      'executing',
      'interpreting',
      'verifying',
      'completed',
    ];
    return order.indexOf(stage);
  };

  const currentIdx = getStageIndex(state.stage);

  return (
    <div className="relative overflow-hidden rounded-2xl bg-[#0B0D10] border border-[#D6B36A]/25 p-6 md:p-8 shadow-2xl shadow-black/80">
      {/* Background ambient gold aura */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#D6B36A]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Bar: Live Status & Safe Cancel */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/8">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 px-3 py-1 rounded-full bg-[#1C222B] border border-white/10 text-xs font-mono">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D6B36A] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D6B36A]" />
            </span>
            <span className="text-[#F4F0E8] font-medium tracking-wider uppercase">
              {state.stageLabel}
            </span>
          </div>

          <div className="flex items-center space-x-1.5 text-xs text-[#9299A5] font-mono">
            <Clock className="w-3.5 h-3.5" />
            <span>{state.elapsedSeconds}s elapsed</span>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {state.stage !== 'completed' && state.stage !== 'failed' && state.stage !== 'cancelled' && (
            <button
              onClick={onCancel}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono text-[#EF4444] bg-[#EF4444]/10 hover:bg-[#EF4444]/20 border border-[#EF4444]/30 transition-all"
            >
              <StopCircle className="w-3.5 h-3.5" />
              <span>Cancel Analysis</span>
            </button>
          )}

          {state.stage === 'completed' && onViewReport && (
            <button
              onClick={onViewReport}
              className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold text-[#0B0D10] bg-[#D6B36A] hover:bg-[#E7C98A] transition-all shadow-md shadow-[#D6B36A]/20"
            >
              <span>View Executive Report</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Centerpiece: Orbital Visualizer & Progress */}
      <div className="relative z-10 py-8 flex flex-col items-center justify-center">
        {/* Orbital Graphic Container */}
        <div className="relative w-48 h-48 flex items-center justify-center my-2">
          {/* Outer Ring */}
          <div className="absolute inset-0 rounded-full border border-dashed border-[#D6B36A]/20 animate-orbit-cw" />
          
          {/* Middle Ring with Satellites */}
          <div className="absolute inset-4 rounded-full border border-white/10 animate-orbit-ccw">
            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#D6B36A] shadow-[0_0_10px_#D6B36A]" />
            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#10B981] shadow-[0_0_8px_#10B981]" />
          </div>

          {/* Inner Ring with Faster Orbit */}
          <div className="absolute inset-9 rounded-full border border-[#D6B36A]/30 animate-orbit-cw-fast" />

          {/* Central Glowing Core */}
          <div className="relative flex flex-col items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-[#1C222B] to-[#12161D] border border-[#D6B36A]/50 shadow-[0_0_35px_rgba(214,179,106,0.25)] animate-glow-breathe">
            <Cpu className="w-8 h-8 text-[#D6B36A] mb-0.5" />
            <span className="text-xs font-mono font-bold text-[#F4F0E8]">
              {state.progressPercent}%
            </span>
          </div>
        </div>

        {/* Current Active Task Banner */}
        <div className="text-center mt-3 max-w-xl">
          <p className="text-sm font-medium text-[#F4F0E8] tracking-wide">
            {state.currentTask}
          </p>
          <p className="text-xs text-[#9299A5] mt-1 font-mono">
            Deterministic Engine • Zero Synthetic Hallucination
          </p>
        </div>

        {/* Global Progress Bar */}
        <div className="w-full max-w-xl mt-5">
          <div className="h-1.5 w-full bg-[#1C222B] rounded-full overflow-hidden border border-white/5">
            <div
              className="h-full bg-gradient-to-r from-[#D6B36A]/60 via-[#D6B36A] to-[#E7C98A] transition-all duration-300 rounded-full"
              style={{ width: `${Math.min(100, Math.max(5, state.progressPercent))}%` }}
            />
          </div>
        </div>

        {/* Real Operation Counters */}
        <div className="grid grid-cols-3 gap-4 w-full max-w-xl mt-6">
          <div className="p-3 rounded-xl bg-[#151920] border border-white/5 text-center">
            <div className="text-lg font-bold font-mono text-[#10B981]">
              {state.completedOperations}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-[#9299A5] font-mono">
              Completed Ops
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#151920] border border-white/5 text-center">
            <div className="text-lg font-bold font-mono text-[#D6B36A]">
              {state.runningOperations}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-[#9299A5] font-mono">
              Running Ops
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#151920] border border-white/5 text-center">
            <div className="text-lg font-bold font-mono text-[#EF4444]">
              {state.failedOperations}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-[#9299A5] font-mono">
              Failed Ops
            </div>
          </div>
        </div>
      </div>

      {/* Stage Roadmap Steps */}
      <div className="relative z-10 py-4 border-t border-b border-white/8 overflow-x-auto">
        <div className="flex items-center justify-between min-w-[620px] px-2">
          {stages.map((stage, idx) => {
            const isDone = currentIdx > idx || state.stage === 'completed';
            const isCurrent = currentIdx === idx && state.stage !== 'completed';
            const Icon = stage.icon;

            return (
              <div key={stage.key} className="flex flex-col items-center text-center relative flex-1">
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full border text-xs transition-all ${
                    isDone
                      ? 'bg-[#10B981]/15 border-[#10B981] text-[#10B981]'
                      : isCurrent
                      ? 'bg-[#D6B36A]/20 border-[#D6B36A] text-[#D6B36A] shadow-[0_0_12px_rgba(214,179,106,0.3)] animate-pulse'
                      : 'bg-[#151920] border-white/10 text-[#9299A5]/50'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-3.5 h-3.5" />}
                </div>
                <span
                  className={`text-[10px] mt-1.5 font-mono ${
                    isDone
                      ? 'text-[#10B981]'
                      : isCurrent
                      ? 'text-[#D6B36A] font-semibold'
                      : 'text-[#9299A5]/50'
                  }`}
                >
                  {stage.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Real-time Activity Execution Log */}
      <div className="relative z-10 mt-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-wider text-[#9299A5]">
            <Activity className="w-3.5 h-3.5 text-[#D6B36A]" />
            <span>Execution Activity Log</span>
          </div>
          <span className="text-[11px] font-mono text-[#9299A5]">
            {state.logs.length} operations logged
          </span>
        </div>

        <div
          ref={logContainerRef}
          className="h-44 overflow-y-auto rounded-xl bg-[#07080B] border border-white/8 p-3 font-mono text-xs space-y-1.5"
        >
          {state.logs.length === 0 ? (
            <div className="flex items-center justify-center h-full text-[#9299A5]/40 italic">
              Awaiting agent activation...
            </div>
          ) : (
            state.logs.map((log) => (
              <div
                key={log.id}
                className="flex items-start space-x-2 leading-relaxed hover:bg-white/[0.02] p-1 rounded"
              >
                <span className="text-[#9299A5]/50 text-[10px] flex-shrink-0 mt-0.5">
                  [{log.timestamp}]
                </span>
                <span
                  className={`text-[10px] uppercase font-semibold px-1 rounded flex-shrink-0 ${
                    log.level === 'success'
                      ? 'text-[#10B981] bg-[#10B981]/10'
                      : log.level === 'error'
                      ? 'text-[#EF4444] bg-[#EF4444]/10'
                      : log.level === 'warning'
                      ? 'text-[#F59E0B] bg-[#F59E0B]/10'
                      : 'text-[#D6B36A] bg-[#D6B36A]/10'
                  }`}
                >
                  {log.stage}
                </span>
                <span
                  className={`flex-1 break-words ${
                    log.level === 'error'
                      ? 'text-[#EF4444]'
                      : log.level === 'success'
                      ? 'text-[#F4F0E8]'
                      : log.level === 'warning'
                      ? 'text-[#F59E0B]'
                      : 'text-[#9299A5]'
                  }`}
                >
                  {log.message}
                </span>
                {log.evidenceId && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#D6B36A]/15 text-[#D6B36A] border border-[#D6B36A]/30 flex-shrink-0">
                    {log.evidenceId}
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
