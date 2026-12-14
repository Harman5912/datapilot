import React, { useState } from 'react';
import {
  Lightbulb,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Activity,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  FileCheck,
  Database
} from 'lucide-react';
import { BIReport, ReportFinding } from '../../types/report';
import { AnyToolResult } from '../../types/tools';

interface KeyInsightsTabProps {
  report: BIReport;
}

export const KeyInsightsTab: React.FC<KeyInsightsTabProps> = ({ report }) => {
  const [expandedEvidence, setExpandedEvidence] = useState<Record<string, boolean>>({});
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const toggleEvidence = (findingId: string) => {
    setExpandedEvidence((prev) => ({
      ...prev,
      [findingId]: !prev[findingId],
    }));
  };

  const categories = [
    { id: 'all', label: 'All Insights' },
    { id: 'Critical', label: 'Critical' },
    { id: 'High', label: 'High Priority' },
    { id: 'Moderate', label: 'Moderate' },
    { id: 'Informational', label: 'Informational' },
  ];

  const filteredFindings = report.findings.filter((f) => {
    if (filterCategory === 'all') return true;
    return f.importance === filterCategory;
  });

  return (
    <div className="space-y-6">
      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#151920] border border-white/8">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id)}
              className={`px-3 py-1 rounded-lg text-xs font-mono transition-all ${
                filterCategory === cat.id
                  ? 'bg-[#D6B36A] text-[#0B0D10] font-bold shadow-sm'
                  : 'bg-[#0B0D10] text-[#9299A5] hover:text-[#F4F0E8] border border-white/5'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="text-xs font-mono text-[#9299A5]">
          Showing {filteredFindings.length} of {report.findings.length} findings
        </div>
      </div>

      {/* Insight Cards List */}
      <div className="space-y-4">
        {filteredFindings.map((finding) => {
          const isExpanded = expandedEvidence[finding.id];
          const evidenceItems: AnyToolResult[] = finding.evidenceIds
            .map((id) => report.evidenceRegistry?.[id])
            .filter(Boolean);

          return (
            <div
              key={finding.id}
              className="p-6 rounded-2xl bg-[#151920] border border-white/8 hover:border-[#D6B36A]/30 transition-all space-y-4"
            >
              {/* Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-xl bg-[#1C222B] text-[#D6B36A] border border-white/5">
                    <Lightbulb className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#F4F0E8] tracking-tight">
                      {finding.title}
                    </h3>
                    <div className="flex items-center space-x-2 text-xs text-[#9299A5] mt-0.5 font-mono">
                      <span>Category: {finding.category.replace('_', ' ').toUpperCase()}</span>
                      <span>•</span>
                      <span className="text-[#10B981]">Confidence: {finding.confidenceScore}%</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span
                    className={`text-xs font-mono uppercase px-2.5 py-1 rounded-lg font-semibold ${
                      finding.importance === 'Critical'
                        ? 'bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30'
                        : finding.importance === 'High'
                        ? 'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30'
                        : 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30'
                    }`}
                  >
                    {finding.importance}
                  </span>
                </div>
              </div>

              {/* Finding Narrative Explanation */}
              <p className="text-sm text-[#F4F0E8]/90 leading-relaxed font-sans">
                {finding.explanation}
              </p>

              {/* Supporting Quantitative Metric Callout */}
              <div className="p-3.5 rounded-xl bg-[#0B0D10] border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-mono text-[#9299A5] uppercase">Calculated Metric:</span>
                  <span className="text-xs font-bold font-mono text-[#D6B36A]">
                    {finding.supportingMetric}
                  </span>
                </div>

                <div className="flex items-center space-x-1.5 text-[11px] font-mono text-[#9299A5]">
                  <span>Evidence:</span>
                  {finding.evidenceIds.map((id) => (
                    <span
                      key={id}
                      className="px-1.5 py-0.5 rounded bg-[#1C222B] text-[#D6B36A] border border-[#D6B36A]/20"
                    >
                      {id}
                    </span>
                  ))}
                </div>
              </div>

              {/* Suggested Operational Action */}
              <div className="flex items-start space-x-2 text-xs text-[#9299A5] pt-1">
                <ArrowRight className="w-4 h-4 text-[#10B981] flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#10B981]">Recommended Action: </strong>
                  <span>{finding.suggestedAction}</span>
                </div>
              </div>

              {/* Expandable Evidence Drawer */}
              <div className="pt-2 border-t border-white/5">
                <button
                  onClick={() => toggleEvidence(finding.id)}
                  className="flex items-center space-x-1 text-xs font-mono text-[#9299A5] hover:text-[#D6B36A] transition-colors"
                >
                  <span>{isExpanded ? 'Hide Calculation Evidence' : 'Inspect Mathematical Evidence'}</span>
                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                {isExpanded && (
                  <div className="mt-3 p-4 rounded-xl bg-[#07080B] border border-white/8 space-y-3 font-mono text-xs">
                    {evidenceItems.length > 0 ? (
                      evidenceItems.map((ev) => (
                        <div key={ev.evidenceId} className="space-y-1.5 border-b border-white/5 pb-3 last:border-0 last:pb-0">
                          <div className="flex items-center justify-between text-[#D6B36A]">
                            <span className="font-bold">Artifact {ev.evidenceId} • Tool: {ev.tool}</span>
                            <span className="text-[10px] text-[#9299A5]">{ev.metadata.executionTimeMs}ms • n={ev.metadata.sampleSize}</span>
                          </div>
                          <p className="text-[11px] text-[#9299A5]">
                            Input Parameters: {JSON.stringify(ev.metadata.inputParams)}
                          </p>
                          <pre className="p-2.5 rounded-lg bg-[#0B0D10] text-[#10B981] overflow-x-auto text-[11px]">
                            {JSON.stringify(ev, null, 2)}
                          </pre>
                        </div>
                      ))
                    ) : (
                      <p className="text-[#9299A5] italic">Evidence item mapped to primary aggregate verification.</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
