import React, { useRef, useState } from 'react';
import {
  UploadCloud,
  FileSpreadsheet,
  Sparkles,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  History,
  FileText,
  Clock,
  Layers,
  BarChart3,
  CheckCircle2,
  Trash2
} from 'lucide-react';
import { BIReport } from '../../types/report';

interface OverviewViewProps {
  onFileUpload: (file: File) => void;
  onLoadDemo: () => void;
  onSelectQuickStart: (objective: string) => void;
  onViewReport: (report: BIReport) => void;
  onDeleteReport: (id: string) => void;
  history: BIReport[];
  isAnalyzing: boolean;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  onFileUpload,
  onLoadDemo,
  onSelectQuickStart,
  onViewReport,
  onDeleteReport,
  history,
  isAnalyzing,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (isValidSpreadsheet(file.name)) {
        onFileUpload(file);
      } else {
        alert('Please upload an Excel (.xlsx, .xls) or CSV (.csv) file.');
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (isValidSpreadsheet(file.name)) {
        onFileUpload(file);
      } else {
        alert('Please upload an Excel (.xlsx, .xls) or CSV (.csv) file.');
      }
    }
  };

  const isValidSpreadsheet = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    return ext === 'xlsx' || ext === 'xls' || ext === 'csv';
  };

  const quickStartObjectives = [
    {
      title: 'Revenue Contraction Root-Cause',
      prompt: 'Analyze sales performance, identify the weakest region, investigate the revenue decline, and recommend three actions management should take.',
      badge: 'Sales Diagnostic',
    },
    {
      title: 'Profit & Channel Margin Analysis',
      prompt: 'Find our most profitable products and weakest-performing sales channels, and compare their contribution margins.',
      badge: 'Profitability',
    },
    {
      title: 'Anomaly & Outlier Investigation',
      prompt: 'Identify unusual transactions, calculate statistical outliers, and investigate possible risk inefficiencies.',
      badge: 'Audit & Risk',
    },
    {
      title: 'General Pattern Discovery',
      prompt: 'Find the most important patterns and statistical correlations in this dataset. Surprise me with key insights.',
      badge: 'Autonomous',
    },
  ];

  const latestReport = history.length > 0 ? history[0] : null;

  return (
    <div className="space-y-10 max-w-7xl mx-auto pb-12">
      {/* Hero Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/8 pb-8">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono tracking-widest text-[#D6B36A] uppercase mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D6B36A]" />
            <span>Autonomous Intelligence Platform</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-[#F4F0E8] tracking-tight">
            Good to see you.
          </h2>
          <p className="text-base text-[#9299A5] mt-1 max-w-2xl">
            Your data has a story. Let's discover it. Upload any spreadsheet, give the agent an objective, and let deterministic JavaScript tools plus Gemini Flash do the rest.
          </p>
        </div>

        {/* Global Metric Cards */}
        <div className="flex items-center space-x-4">
          <div className="px-4 py-3 rounded-xl bg-[#151920] border border-white/8 text-center min-w-[120px]">
            <div className="text-2xl font-bold font-mono text-[#D6B36A]">{history.length}</div>
            <div className="text-[10px] uppercase tracking-wider text-[#9299A5] font-mono">Analyses Run</div>
          </div>
          <div className="px-4 py-3 rounded-xl bg-[#151920] border border-white/8 text-center min-w-[120px]">
            <div className="text-2xl font-bold font-mono text-[#10B981]">100%</div>
            <div className="text-[10px] uppercase tracking-wider text-[#9299A5] font-mono">Evidence-Backed</div>
          </div>
        </div>
      </div>

      {/* Visual Centerpiece: Inviting Spreadsheet Upload Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative group cursor-pointer overflow-hidden rounded-3xl p-10 md:p-14 border-2 border-dashed transition-all duration-300 text-center ${
          isDragOver
            ? 'border-[#D6B36A] bg-[#D6B36A]/10 scale-[1.01] shadow-2xl shadow-[#D6B36A]/20'
            : 'border-white/15 hover:border-[#D6B36A]/60 bg-gradient-to-b from-[#151920]/90 to-[#0F1318]/90 hover:bg-[#151920] shadow-xl'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx, .xls, .csv"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-[#D6B36A]/5 rounded-full blur-3xl pointer-events-none group-hover:bg-[#D6B36A]/10 transition-colors" />

        <div className="relative z-10 flex flex-col items-center max-w-lg mx-auto">
          {/* Animated upload icon badge */}
          <div className="w-18 h-18 rounded-2xl bg-[#1C222B] border border-[#D6B36A]/30 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:border-[#D6B36A] transition-all shadow-lg shadow-black/60">
            <UploadCloud className="w-9 h-9 text-[#D6B36A]" />
          </div>

          <h3 className="text-xl md:text-2xl font-bold text-[#F4F0E8] tracking-tight">
            Drop your spreadsheet here, or <span className="text-[#D6B36A] underline underline-offset-4 decoration-[#D6B36A]/50">browse files</span>
          </h3>
          <p className="text-sm text-[#9299A5] mt-2 leading-relaxed">
            Supports Microsoft Excel (<span className="text-[#F4F0E8] font-mono">.xlsx</span>, <span className="text-[#F4F0E8] font-mono">.xls</span>) and Comma-Separated Values (<span className="text-[#F4F0E8] font-mono">.csv</span>). Raw files are processed locally.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#1C222B] text-[#9299A5] border border-white/5">
              Multi-sheet support
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#1C222B] text-[#9299A5] border border-white/5">
              Auto schema inference
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#1C222B] text-[#9299A5] border border-white/5">
              Zero code needed
            </span>
          </div>

          {/* Quick Actions Bar */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-8" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-[#0B0D10] bg-[#D6B36A] hover:bg-[#E7C98A] transition-all shadow-md shadow-[#D6B36A]/20"
            >
              Browse Files
            </button>

            <button
              onClick={onLoadDemo}
              className="flex items-center space-x-2 px-5 py-2.5 rounded-xl text-sm font-medium text-[#F4F0E8] bg-[#1C222B] hover:bg-[#252C37] border border-white/10 hover:border-[#D6B36A]/40 transition-all"
            >
              <Sparkles className="w-4 h-4 text-[#D6B36A]" />
              <span>Try Demo Dataset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick-Start Analysis Prompt Suggestions */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-[#D6B36A]" />
            <h3 className="text-base font-bold text-[#F4F0E8]">Autonomous Analysis Blueprints</h3>
          </div>
          <span className="text-xs text-[#9299A5]">Click a goal to auto-load demo data and start</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quickStartObjectives.map((item, idx) => (
            <div
              key={idx}
              onClick={() => onSelectQuickStart(item.prompt)}
              className="group p-5 rounded-2xl bg-[#151920] border border-white/8 hover:border-[#D6B36A]/50 hover:bg-[#1A202A] transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono text-[#D6B36A] px-2 py-0.5 rounded bg-[#D6B36A]/10 border border-[#D6B36A]/20">
                    {item.badge}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#9299A5] group-hover:text-[#D6B36A] group-hover:translate-x-1 transition-all" />
                </div>
                <h4 className="text-sm font-semibold text-[#F4F0E8] group-hover:text-[#D6B36A] transition-colors">
                  {item.title}
                </h4>
                <p className="text-xs text-[#9299A5] mt-1 line-clamp-2 leading-relaxed">
                  "{item.prompt}"
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Latest Report & Recent History Section */}
      {history.length > 0 && (
        <div className="pt-6 border-t border-white/8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <History className="w-4 h-4 text-[#D6B36A]" />
              <h3 className="text-base font-bold text-[#F4F0E8]">Recent Intelligence Reports</h3>
            </div>
            <span className="text-xs text-[#9299A5]">{history.length} saved reports</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {history.slice(0, 3).map((rep) => (
              <div
                key={rep.id}
                className="p-5 rounded-2xl bg-[#151920] border border-white/8 hover:border-[#D6B36A]/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#9299A5] mb-2 font-mono">
                    <span className="truncate max-w-[150px]">{rep.fileName}</span>
                    <span>{new Date(rep.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h4 className="text-sm font-semibold text-[#F4F0E8] line-clamp-2 mb-2">
                    {rep.title}
                  </h4>
                  <p className="text-xs text-[#9299A5] line-clamp-2 leading-relaxed">
                    "{rep.objective}"
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 mt-4 border-t border-white/5">
                  <div className="flex items-center space-x-2 text-xs text-[#10B981] font-mono">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Score: {rep.verification.score}%</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onDeleteReport(rep.id)}
                      className="p-1.5 rounded-lg text-[#9299A5] hover:text-[#EF4444] hover:bg-white/5 transition-colors"
                      title="Delete report"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onViewReport(rep)}
                      className="flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-medium text-[#D6B36A] hover:bg-[#D6B36A]/10 border border-[#D6B36A]/30 transition-all"
                    >
                      <span>View</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
