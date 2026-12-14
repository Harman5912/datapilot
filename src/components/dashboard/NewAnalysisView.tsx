import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Layers,
  Database,
  Hash,
  Sparkles,
  Play,
  RotateCcw,
  Trash2,
  Table as TableIcon,
  ChevronDown,
  Info,
  Calendar,
  BarChart,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { ParsedWorkbook, SheetProfile } from '../../types/dataset';

interface NewAnalysisViewProps {
  workbook: ParsedWorkbook | null;
  onSelectSheet: (sheetName: string) => void;
  onChangeHeaderRow: (rowIndex: number) => void;
  onRemoveFile: () => void;
  onRunAnalysis: (objective: string) => void;
  isAnalyzing: boolean;
  initialObjective?: string;
}

export const NewAnalysisView: React.FC<NewAnalysisViewProps> = ({
  workbook,
  onSelectSheet,
  onChangeHeaderRow,
  onRemoveFile,
  onRunAnalysis,
  isAnalyzing,
  initialObjective = '',
}) => {
  const [objective, setObjective] = useState<string>(
    initialObjective ||
      'Analyze sales performance, identify the weakest region, investigate the revenue decline, and recommend three actions management should take.'
  );

  if (!workbook) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl bg-[#151920] border border-white/8 min-h-[450px]">
        <div className="w-16 h-16 rounded-2xl bg-[#1C222B] border border-white/10 flex items-center justify-center mb-4 text-[#D6B36A]">
          <FileSpreadsheet className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-[#F4F0E8]">No Active Spreadsheet Loaded</h3>
        <p className="text-sm text-[#9299A5] mt-1 max-w-md">
          Please upload a spreadsheet or load the demonstration dataset from the Overview tab to initialize the autonomous analysis workspace.
        </p>
      </div>
    );
  }

  const activeSheetData = workbook.sheets[workbook.activeSheetName];
  const profile: SheetProfile = activeSheetData?.profile;

  const suggestedObjectives = [
    'Analyze sales performance, identify the weakest region, investigate the revenue decline, and recommend three actions management should take.',
    'Find our most profitable products and weakest-performing regions.',
    'Identify unusual expenses and investigate possible cost inefficiencies.',
    'Compare monthly performance and recommend areas for improvement.',
    'Find the most important patterns in this dataset. Surprise me.',
  ];

  const handleRun = () => {
    if (!objective.trim()) {
      alert('Please enter an analysis objective or select one of the suggested goals.');
      return;
    }
    onRunAnalysis(objective.trim());
  };

  const handleGeneralDiscovery = () => {
    const generalGoal = 'Perform a holistic general discovery analysis: identify dominant trends, segment contributions, statistical anomalies, and top/bottom cohorts.';
    setObjective(generalGoal);
    onRunAnalysis(generalGoal);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* File & Dataset Header Summary */}
      <div className="p-6 rounded-2xl bg-[#151920] border border-white/8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-white/8">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-[#1C222B] border border-[#D6B36A]/30 flex items-center justify-center text-[#D6B36A] flex-shrink-0">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-lg font-bold text-[#F4F0E8]">{workbook.fileName}</h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#D6B36A]/10 text-[#D6B36A] border border-[#D6B36A]/20">
                  {(workbook.fileSizeBytes / 1024).toFixed(1)} KB
                </span>
              </div>
              <p className="text-xs text-[#9299A5] mt-0.5">
                Uploaded {new Date(workbook.uploadedAt).toLocaleTimeString()} • Read-Only Sandbox Mode
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Sheet Selector */}
            {workbook.sheetNames.length > 1 && (
              <div className="flex items-center space-x-2">
                <span className="text-xs text-[#9299A5] font-mono">Worksheet:</span>
                <select
                  value={workbook.activeSheetName}
                  onChange={(e) => onSelectSheet(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-[#0B0D10] border border-white/10 text-xs font-mono text-[#F4F0E8] focus:border-[#D6B36A] focus:outline-none"
                >
                  {workbook.sheetNames.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              onClick={onRemoveFile}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono text-[#9299A5] hover:text-[#EF4444] hover:bg-white/5 border border-white/5 transition-colors"
              title="Unload current spreadsheet"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove File</span>
            </button>
          </div>
        </div>

        {/* Dataset Quick Stats */}
        {profile && (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 pt-5">
            <div className="p-3 rounded-xl bg-[#0B0D10] border border-white/5">
              <span className="text-[10px] font-mono text-[#9299A5] uppercase">Records</span>
              <p className="text-base font-bold font-mono text-[#F4F0E8]">
                {profile.rowCount.toLocaleString()}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#0B0D10] border border-white/5">
              <span className="text-[10px] font-mono text-[#9299A5] uppercase">Columns</span>
              <p className="text-base font-bold font-mono text-[#F4F0E8]">
                {profile.columnCount}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#0B0D10] border border-white/5">
              <span className="text-[10px] font-mono text-[#9299A5] uppercase">Measures</span>
              <p className="text-base font-bold font-mono text-[#D6B36A]">
                {profile.columns.filter((c) => c.isPotentialMeasure).length}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#0B0D10] border border-white/5">
              <span className="text-[10px] font-mono text-[#9299A5] uppercase">Dimensions</span>
              <p className="text-base font-bold font-mono text-[#F4F0E8]">
                {profile.columns.filter((c) => c.isPotentialDimension).length}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#0B0D10] border border-white/5">
              <span className="text-[10px] font-mono text-[#9299A5] uppercase">Date Cols</span>
              <p className="text-base font-bold font-mono text-[#10B981]">
                {profile.columns.filter((c) => c.isPotentialDate).length}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#0B0D10] border border-white/5">
              <span className="text-[10px] font-mono text-[#9299A5] uppercase">Data Health</span>
              <p className="text-base font-bold font-mono text-[#10B981]">
                {Math.max(70, 100 - profile.missingPercentageTotal * 2)}%
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Column Schema & Type Inspection Chips */}
      {profile && (
        <div className="p-6 rounded-2xl bg-[#151920] border border-white/8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Layers className="w-4 h-4 text-[#D6B36A]" />
              <h4 className="text-sm font-bold text-[#F4F0E8]">Detected Column Types & Schema</h4>
            </div>
            <span className="text-xs text-[#9299A5] font-mono">
              Header Row: Index {profile.headerRowIndex}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {profile.columns.map((col) => (
              <div
                key={col.name}
                className="p-3 rounded-xl bg-[#0B0D10] border border-white/5 hover:border-white/10 transition-all"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-[#F4F0E8] truncate" title={col.name}>
                    {col.name}
                  </span>
                  <span
                    className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded ${
                      col.type === 'numeric'
                        ? 'bg-[#D6B36A]/10 text-[#D6B36A] border border-[#D6B36A]/30'
                        : col.type === 'date'
                        ? 'bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/30'
                        : col.type === 'boolean'
                        ? 'bg-purple-500/10 text-purple-400 border border-purple-500/30'
                        : 'bg-white/5 text-[#9299A5] border border-white/10'
                    }`}
                  >
                    {col.type}
                  </span>
                </div>

                <div className="text-[11px] text-[#9299A5] font-mono flex items-center justify-between">
                  <span>{col.uniqueCount} distinct</span>
                  {col.nullPercentage > 0 ? (
                    <span className="text-[#F59E0B]">{col.nullPercentage}% null</span>
                  ) : (
                    <span className="text-[#10B981]">100% full</span>
                  )}
                </div>

                {col.avg !== undefined && (
                  <div className="text-[10px] text-[#D6B36A]/80 font-mono mt-1">
                    avg: {col.avg.toLocaleString()} [min: {col.min?.toLocaleString()}, max: {col.max?.toLocaleString()}]
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Data Preview Table */}
      {profile && profile.previewRows.length > 0 && (
        <div className="p-6 rounded-2xl bg-[#151920] border border-white/8">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <TableIcon className="w-4 h-4 text-[#D6B36A]" />
              <h4 className="text-sm font-bold text-[#F4F0E8]">Raw Data Preview (First 8 Rows)</h4>
            </div>
            <span className="text-xs text-[#9299A5] font-mono">Original data preserved</span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/5">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#1C222B] text-[#D6B36A] uppercase text-[10px] tracking-wider border-b border-white/5">
                <tr>
                  <th className="py-2.5 px-3 w-10">#</th>
                  {profile.headers.map((h) => (
                    <th key={h} className="py-2.5 px-3 font-semibold whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-[#F4F0E8]/90">
                {profile.previewRows.slice(0, 8).map((row, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.02]">
                    <td className="py-2 px-3 text-[#9299A5]/60">{idx + 1}</td>
                    {profile.headers.map((h) => (
                      <td key={h} className="py-2 px-3 whitespace-nowrap">
                        {row[h] !== null && row[h] !== undefined ? (
                          String(row[h])
                        ) : (
                          <span className="text-[#9299A5]/40 italic">(null)</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Main Objective Input Section */}
      <div className="p-8 rounded-3xl bg-gradient-to-b from-[#1C222B] to-[#151920] border border-[#D6B36A]/40 shadow-2xl space-y-6">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-widest text-[#D6B36A] mb-2">
            <Sparkles className="w-4 h-4 text-[#D6B36A]" />
            <span>Autonomous Intelligence Objective</span>
          </div>
          <h3 className="text-2xl font-bold text-[#F4F0E8] tracking-tight">
            What would you like your data to reveal?
          </h3>
          <p className="text-sm text-[#9299A5] mt-1">
            State your business objective in plain English. The agent will formulate a plan, run mathematical tools, verify findings, and produce a complete executive report.
          </p>
        </div>

        {/* Input Textarea */}
        <div className="relative">
          <textarea
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
            rows={3}
            disabled={isAnalyzing}
            placeholder="Example: Investigate the decline in monthly revenue, isolate the weakest geographical region, and recommend how we can improve performance..."
            className="w-full px-5 py-4 rounded-2xl bg-[#0B0D10] border border-white/15 focus:border-[#D6B36A] text-sm text-[#F4F0E8] placeholder-[#9299A5]/50 focus:outline-none focus:ring-2 focus:ring-[#D6B36A]/20 transition-all resize-none font-sans"
          />
        </div>

        {/* Suggested Objective Buttons */}
        <div>
          <span className="text-xs font-mono text-[#9299A5] uppercase tracking-wider block mb-2.5">
            Or choose a suggested objective:
          </span>
          <div className="flex flex-wrap gap-2">
            {suggestedObjectives.map((sug, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setObjective(sug)}
                disabled={isAnalyzing}
                className="px-3.5 py-1.5 rounded-xl text-xs bg-[#0B0D10] hover:bg-[#1C222B] text-[#9299A5] hover:text-[#F4F0E8] border border-white/8 hover:border-[#D6B36A]/40 transition-all text-left"
              >
                {sug}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/8">
          <button
            type="button"
            onClick={handleGeneralDiscovery}
            disabled={isAnalyzing}
            className="px-4 py-2.5 rounded-xl text-xs font-mono font-medium text-[#9299A5] hover:text-[#F4F0E8] bg-[#0B0D10] hover:bg-[#1C222B] border border-white/10 transition-all"
          >
            General Discovery (Surprise Me)
          </button>

          <button
            type="button"
            onClick={handleRun}
            disabled={isAnalyzing}
            className={`flex items-center space-x-2 px-8 py-3.5 rounded-2xl text-sm font-bold text-[#0B0D10] transition-all shadow-xl shadow-[#D6B36A]/25 ${
              isAnalyzing
                ? 'bg-[#D6B36A]/60 cursor-not-allowed'
                : 'bg-gradient-to-r from-[#FFF0D0] via-[#D6B36A] to-[#B89246] hover:scale-[1.02] active:scale-[0.98]'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#0B0D10]" />
            <span>{isAnalyzing ? 'Autonomous Agent Running...' : 'Analyze My Data'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
