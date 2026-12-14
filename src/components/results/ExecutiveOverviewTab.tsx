import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowRight,
  Target
} from 'lucide-react';
import { BIReport } from '../../types/report';

interface ExecutiveOverviewTabProps {
  report: BIReport;
  onNavigateTab: (tabId: string) => void;
}

export const ExecutiveOverviewTab: React.FC<ExecutiveOverviewTabProps> = ({
  report,
  onNavigateTab,
}) => {
  return (
    <div className="space-y-8">
      {/* Top Meta Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#151920] border border-white/8 text-xs font-mono">
        <div className="flex items-center space-x-4 text-[#9299A5]">
          <span>
            Records Analyzed: <strong className="text-[#F4F0E8]">{report.totalRecordsAnalyzed.toLocaleString()}</strong>
          </span>
          <span>•</span>
          <span>
            Active Sheet: <strong className="text-[#F4F0E8]">{report.sheetName}</strong>
          </span>
          <span>•</span>
          <span>
            File: <strong className="text-[#F4F0E8]">{report.fileName}</strong>
          </span>
        </div>

        <div className="flex items-center space-x-2 text-[#10B981]">
          <ShieldCheck className="w-4 h-4" />
          <span>Verification Score: {report.verification.score}%</span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {report.kpis.map((kpi) => (
          <div
            key={kpi.id}
            className="p-5 rounded-2xl bg-[#151920] border border-white/8 hover:border-[#D6B36A]/40 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-[#9299A5] mb-2 font-mono">
                <span className="uppercase tracking-wider text-[11px]">{kpi.label}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#D6B36A]/10 text-[#D6B36A] border border-[#D6B36A]/20">
                  {kpi.evidenceId}
                </span>
              </div>
              <div className="text-2xl md:text-3xl font-extrabold font-mono text-[#F4F0E8] tracking-tight">
                {kpi.formattedValue}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs">
              {kpi.change ? (
                <div
                  className={`flex items-center space-x-1 font-mono font-medium ${
                    kpi.change.isPositive ? 'text-[#10B981]' : 'text-[#EF4444]'
                  }`}
                >
                  {kpi.change.direction === 'up' ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {kpi.change.direction === 'up' ? '+' : '-'}
                    {kpi.change.value}%
                  </span>
                  {kpi.change.periodLabel && (
                    <span className="text-[#9299A5] text-[10px] ml-1 truncate max-w-[90px]">
                      ({kpi.change.periodLabel})
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-[#9299A5] text-[11px]">Deterministic measure</span>
              )}
              <span className="text-[10px] text-[#9299A5] italic truncate max-w-[120px]" title={kpi.description}>
                {kpi.description}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Executive Summary Block */}
      <div className="p-8 rounded-3xl bg-[#151920] border border-white/8 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-[#D6B36A]" />
            <h3 className="text-base font-bold text-[#F4F0E8] uppercase tracking-wider font-mono">
              Executive Briefing
            </h3>
          </div>
          <span className="text-xs font-mono text-[#D6B36A]">
            Objective: "{report.objective}"
          </span>
        </div>

        <p className="text-sm md:text-base text-[#F4F0E8]/90 leading-relaxed font-sans">
          {report.executiveSummary}
        </p>
      </div>

      {/* Critical Observations & Priority Actions Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Important Findings Preview */}
        <div className="p-6 rounded-2xl bg-[#151920] border border-white/8 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Lightbulb className="w-4 h-4 text-[#D6B36A]" />
              <h4 className="text-sm font-bold text-[#F4F0E8]">Key Discovered Findings</h4>
            </div>
            <button
              onClick={() => onNavigateTab('insights')}
              className="text-xs text-[#D6B36A] hover:underline flex items-center space-x-1 font-mono"
            >
              <span>View All ({report.findings.length})</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-3">
            {report.findings.slice(0, 3).map((f) => (
              <div
                key={f.id}
                className="p-3.5 rounded-xl bg-[#0B0D10] border border-white/5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#F4F0E8] truncate max-w-[260px]">
                    {f.title}
                  </span>
                  <span
                    className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded ${
                      f.importance === 'Critical'
                        ? 'bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30'
                        : f.importance === 'High'
                        ? 'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30'
                        : 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30'
                    }`}
                  >
                    {f.importance}
                  </span>
                </div>
                <p className="text-xs text-[#9299A5] line-clamp-2 leading-relaxed">
                  {f.explanation}
                </p>
                <div className="flex items-center justify-between text-[11px] font-mono text-[#D6B36A] pt-1">
                  <span>{f.supportingMetric}</span>
                  <span className="text-[#9299A5]/60 text-[10px]">Evidence: {f.evidenceIds.join(', ')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Priority Recommendations */}
        <div className="p-6 rounded-2xl bg-[#151920] border border-white/8 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Target className="w-4 h-4 text-[#10B981]" />
              <h4 className="text-sm font-bold text-[#F4F0E8]">Strategic Recommendations</h4>
            </div>
            <span className="text-xs font-mono text-[#9299A5]">Prioritized Roadmap</span>
          </div>

          <div className="space-y-3">
            {report.recommendations.map((rec) => (
              <div
                key={rec.id}
                className="p-3.5 rounded-xl bg-[#0B0D10] border border-white/5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[#1C222B] text-[#D6B36A] font-bold">
                      P{rec.priority}
                    </span>
                    <span className="text-xs font-bold text-[#F4F0E8] truncate max-w-[220px]">
                      {rec.title}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-[#9299A5]">
                    {rec.timeframe}
                  </span>
                </div>
                <p className="text-xs text-[#9299A5] line-clamp-2 leading-relaxed">
                  {rec.description}
                </p>
                <div className="text-[11px] font-mono text-[#10B981] pt-1">
                  Impact: {rec.expectedImpact}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
