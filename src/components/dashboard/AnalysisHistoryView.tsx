import React, { useState } from 'react';
import {
  History,
  FileText,
  Search,
  Trash2,
  ArrowRight,
  Download,
  FileSpreadsheet,
  ShieldCheck,
  Calendar,
  Database
} from 'lucide-react';
import { BIReport } from '../../types/report';
import { exportReportToPdf } from '../../services/exportPdf';
import { exportReportToExcel } from '../../services/exportExcel';

interface AnalysisHistoryViewProps {
  history: BIReport[];
  onViewReport: (report: BIReport) => void;
  onDeleteReport: (id: string) => void;
  onClearAll: () => void;
}

export const AnalysisHistoryView: React.FC<AnalysisHistoryViewProps> = ({
  history,
  onViewReport,
  onDeleteReport,
  onClearAll,
}) => {
  const [search, setSearch] = useState('');

  const filteredHistory = history.filter((r) => {
    const q = search.toLowerCase();
    return (
      r.title.toLowerCase().includes(q) ||
      r.objective.toLowerCase().includes(q) ||
      r.fileName.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/8">
        <div>
          <h2 className="text-2xl font-bold text-[#F4F0E8] tracking-tight">
            Analysis Archive & Reports
          </h2>
          <p className="text-sm text-[#9299A5] mt-1">
            Browse and export previously completed autonomous business intelligence assessments.
          </p>
        </div>

        {history.length > 0 && (
          <button
            onClick={() => {
              if (confirm('Are you sure you want to delete all saved reports? This cannot be undone.')) {
                onClearAll();
              }
            }}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono text-[#EF4444] hover:bg-[#EF4444]/10 border border-[#EF4444]/30 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All History</span>
          </button>
        )}
      </div>

      {/* Search Input */}
      {history.length > 0 && (
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9299A5]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved analyses by title, objective, or file..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#151920] border border-white/10 focus:border-[#D6B36A] text-xs text-[#F4F0E8] placeholder-[#9299A5]/50 focus:outline-none font-mono"
          />
        </div>
      )}

      {/* History List */}
      {filteredHistory.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#151920] border border-white/8 space-y-3">
          <History className="w-12 h-12 mx-auto text-[#D6B36A]/40" />
          <h3 className="text-base font-bold text-[#F4F0E8]">No Saved Analyses Found</h3>
          <p className="text-xs text-[#9299A5] max-w-sm mx-auto">
            {history.length === 0
              ? 'Run an autonomous analysis on an uploaded spreadsheet or demo dataset to generate your first intelligence report.'
              : 'No historical analyses match your current search criteria.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredHistory.map((rep) => (
            <div
              key={rep.id}
              className="p-6 rounded-2xl bg-[#151920] border border-white/8 hover:border-[#D6B36A]/40 transition-all flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-[#9299A5] mb-2">
                  <span className="flex items-center space-x-1.5 truncate max-w-[200px]">
                    <Database className="w-3.5 h-3.5 text-[#D6B36A]" />
                    <strong className="text-[#F4F0E8]">{rep.fileName}</strong>
                  </span>
                  <span>{new Date(rep.createdAt).toLocaleDateString()}</span>
                </div>

                <h3 className="text-base font-bold text-[#F4F0E8] line-clamp-2 mb-2">
                  {rep.title}
                </h3>

                <p className="text-xs text-[#9299A5] line-clamp-3 leading-relaxed">
                  "{rep.objective}"
                </p>

                <div className="flex flex-wrap items-center gap-3 mt-4 text-[11px] font-mono text-[#D6B36A]">
                  <span>{rep.kpis?.length || 0} KPIs</span>
                  <span>•</span>
                  <span>{rep.findings?.length || 0} Findings</span>
                  <span>•</span>
                  <span>{rep.recommendations?.length || 0} Actions</span>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => exportReportToPdf(rep)}
                    className="p-1.5 rounded-lg text-[#9299A5] hover:text-[#D6B36A] hover:bg-white/5 transition-colors"
                    title="Export PDF"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => exportReportToExcel(rep)}
                    className="p-1.5 rounded-lg text-[#9299A5] hover:text-[#10B981] hover:bg-white/5 transition-colors"
                    title="Export Excel"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteReport(rep.id)}
                    className="p-1.5 rounded-lg text-[#9299A5] hover:text-[#EF4444] hover:bg-white/5 transition-colors"
                    title="Delete report"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={() => onViewReport(rep)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0B0D10] bg-[#D6B36A] hover:bg-[#E7C98A] transition-all shadow-sm"
                >
                  <span>Open Report</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
