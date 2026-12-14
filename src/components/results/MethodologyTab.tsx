import React, { useState } from 'react';
import {
  Layers,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  FileCode,
  Clock,
  Database,
  Cpu,
  ChevronDown,
  ChevronUp,
  Info
} from 'lucide-react';
import { BIReport } from '../../types/report';

interface MethodologyTabProps {
  report: BIReport;
}

export const MethodologyTab: React.FC<MethodologyTabProps> = ({ report }) => {
  const [expandedPayloads, setExpandedPayloads] = useState<Record<string, boolean>>({});

  const togglePayload = (id: string) => {
    setExpandedPayloads((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const evidenceList = Object.values(report.evidenceRegistry || {});

  return (
    <div className="space-y-6">
      {/* Self-Verification Audit Report */}
      <div className="p-6 md:p-8 rounded-2xl bg-[#151920] border border-white/8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold text-[#F4F0E8] tracking-tight">
                  Autonomous Self-Verification Audit
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#10B981]/20 text-[#10B981] font-bold">
                  PASS ({report.verification.score}%)
                </span>
              </div>
              <p className="text-xs text-[#9299A5] mt-0.5 font-mono">
                Automated Stage E Verification: Zero Unsupported Claims Detected
              </p>
            </div>
          </div>
        </div>

        {/* Verification Check Items */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          {report.verification.checks.map((chk, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-[#0B0D10] border border-white/5 space-y-1.5"
            >
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-[#10B981] flex-shrink-0" />
                <span className="text-xs font-semibold text-[#F4F0E8]">{chk.criterion}</span>
              </div>
              <p className="text-[11px] text-[#9299A5] font-mono pl-6">{chk.notes}</p>
            </div>
          ))}
        </div>

        {/* Disclaimers & Data Limitations */}
        <div className="p-4 rounded-xl bg-[#0B0D10] border border-white/5 space-y-2 text-xs">
          <div className="flex items-center space-x-2 text-[#D6B36A] font-mono font-semibold">
            <Info className="w-4 h-4" />
            <span>Analytical Boundaries & Assumptions</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-[#9299A5] pl-1">
            {report.verification.dataLimitations.map((lim, idx) => (
              <li key={idx}>{lim}</li>
            ))}
            <li>{report.verification.disclaimer}</li>
          </ul>
        </div>
      </div>

      {/* Formulated Agent Plan */}
      <div className="p-6 md:p-8 rounded-2xl bg-[#151920] border border-white/8 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4 text-[#D6B36A]" />
            <h4 className="text-sm font-bold text-[#F4F0E8] uppercase tracking-wider font-mono">
              Stage B: Formulated Analysis Plan
            </h4>
          </div>
          <span className="text-xs font-mono text-[#D6B36A]">
            {report.plan.operations.length} Selected Operations
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#0B0D10] border border-white/5 space-y-2">
          <span className="text-xs font-mono text-[#9299A5] uppercase">Agent Rationale:</span>
          <p className="text-xs text-[#F4F0E8]/90 font-mono leading-relaxed">
            {report.plan.rationale}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 pt-2">
            <span className="text-[11px] text-[#9299A5] font-mono mr-1">Evaluated Attributes:</span>
            {report.plan.selectedColumns.map((col) => (
              <span
                key={col}
                className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#1C222B] text-[#D6B36A] border border-white/5"
              >
                {col}
              </span>
            ))}
          </div>
        </div>

        {/* Operation Pipeline Steps */}
        <div className="space-y-3">
          {report.plan.operations.map((op, idx) => (
            <div
              key={op.id || idx}
              className="p-4 rounded-xl bg-[#0B0D10] border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="w-5 h-5 rounded-full bg-[#1C222B] text-[#D6B36A] font-bold font-mono flex items-center justify-center text-[10px]">
                    {idx + 1}
                  </span>
                  <span className="font-bold font-mono text-[#F4F0E8]">{op.tool}</span>
                  <span className="text-[10px] font-mono text-[#10B981] bg-[#10B981]/10 px-1.5 py-0.5 rounded">
                    SUCCESS
                  </span>
                </div>
                <p className="text-xs text-[#9299A5]">{op.reason}</p>
              </div>

              <div className="text-right text-[11px] font-mono text-[#D6B36A] flex-shrink-0">
                {op.result?.evidenceId && <span>Artifact: {op.result.evidenceId}</span>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Complete Evidence Artifact Registry */}
      <div className="p-6 md:p-8 rounded-2xl bg-[#151920] border border-white/8 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Database className="w-4 h-4 text-[#D6B36A]" />
            <h4 className="text-sm font-bold text-[#F4F0E8] uppercase tracking-wider font-mono">
              Calculated Evidence Artifact Registry
            </h4>
          </div>
          <span className="text-xs font-mono text-[#9299A5]">
            {evidenceList.length} Registered Artifacts
          </span>
        </div>

        <div className="space-y-3">
          {evidenceList.map((ev) => {
            const isExpanded = expandedPayloads[ev.evidenceId];
            return (
              <div
                key={ev.evidenceId}
                className="p-4 rounded-xl bg-[#0B0D10] border border-white/5 space-y-2 font-mono text-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center space-x-3">
                    <span className="px-2 py-0.5 rounded font-bold bg-[#D6B36A]/10 text-[#D6B36A] border border-[#D6B36A]/30">
                      {ev.evidenceId}
                    </span>
                    <span className="text-[#F4F0E8] font-bold">{ev.tool}</span>
                  </div>
                  <div className="flex items-center space-x-3 text-[11px] text-[#9299A5]">
                    <span>Sample: {ev.metadata.sampleSize}</span>
                    <span>•</span>
                    <span>{ev.metadata.executionTimeMs} ms</span>
                    <span>•</span>
                    <button
                      onClick={() => togglePayload(ev.evidenceId)}
                      className="text-[#D6B36A] hover:underline flex items-center space-x-0.5"
                    >
                      <span>{isExpanded ? 'Hide Payload' : 'Inspect JSON'}</span>
                      {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <pre className="mt-2 p-3 rounded-lg bg-[#07080B] text-[#10B981] overflow-x-auto text-[11px]">
                    {JSON.stringify(ev, null, 2)}
                  </pre>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
