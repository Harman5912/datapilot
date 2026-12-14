import React from 'react';
import {
  Menu,
  Play,
  Key,
  Download,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Database,
  Sparkles
} from 'lucide-react';
import { NavView } from './Sidebar';

interface HeaderProps {
  currentView: NavView;
  onMobileMenuToggle: () => void;
  onLoadDemo: () => void;
  onOpenSettings: () => void;
  hasActiveReport: boolean;
  onExportPdf?: () => void;
  onExportExcel?: () => void;
  isApiKeyConfigured: boolean;
  activeDatasetName?: string;
  activeSheetName?: string;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onMobileMenuToggle,
  onLoadDemo,
  onOpenSettings,
  hasActiveReport,
  onExportPdf,
  onExportExcel,
  isApiKeyConfigured,
  activeDatasetName,
  activeSheetName,
}) => {
  const getViewTitle = () => {
    switch (currentView) {
      case 'overview':
        return { title: 'Command Center', subtitle: 'Overview & Data Ingestion' };
      case 'new_analysis':
        return { title: 'Agent Workspace', subtitle: 'Formulate Objective & Run Agent' };
      case 'copilot':
        return { title: 'AI Intelligence Copilot', subtitle: 'Interactive Q&A & Diagnostic Inquiries' };
      case 'powerbi':
        return { title: 'Power BI Studio', subtitle: 'DAX Measures, Data Model & Theme Exporter' };
      case 'sql_studio':
        return { title: 'SQL Studio & Runner', subtitle: 'Production Window Queries & Live Preview' };
      case 'excel_studio':
        return { title: 'Excel Modeling Studio', subtitle: 'Modern Dynamic Array Formulas & Pivot Blueprints' };
      case 'history':
        return { title: 'Analysis History', subtitle: 'Saved Intelligence Reports' };
      case 'explorer':
        return { title: 'Spreadsheet Explorer', subtitle: 'Interactive Data Inspection' };
      case 'insights':
        return { title: 'Key Insights', subtitle: 'Evidence-Backed Findings' };
      case 'reports':
        return { title: 'Executive Report', subtitle: 'Comprehensive Intelligence Overview' };
      case 'settings':
        return { title: 'Settings & Model Configuration', subtitle: 'Gemini AI & System Parameters' };
      default:
        return { title: 'DATAPILOT', subtitle: 'Turn Data Into Decisions' };
    }
  };

  const viewMeta = getViewTitle();

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 border-b border-white/8 bg-[#0B0D10]/90 backdrop-blur-xl">
      <div className="flex items-center space-x-4">
        {/* Mobile menu button */}
        <button
          onClick={onMobileMenuToggle}
          className="md:hidden p-2 rounded-lg text-[#9299A5] hover:text-[#F4F0E8] hover:bg-white/5"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-lg font-bold text-[#F4F0E8] tracking-tight">{viewMeta.title}</h1>
            {activeDatasetName && (
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono bg-[#1C222B] text-[#D6B36A] border border-[#D6B36A]/20">
                <Database className="w-3 h-3 mr-1" />
                {activeDatasetName} {activeSheetName ? `• ${activeSheetName}` : ''}
              </span>
            )}
          </div>
          <p className="text-xs text-[#9299A5]">{viewMeta.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center space-x-3">
        {/* Try Demo Button */}
        <button
          onClick={onLoadDemo}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#F4F0E8] bg-[#1C222B] hover:bg-[#252C37] border border-white/10 hover:border-[#D6B36A]/40 transition-all shadow-sm"
          title="Load pre-built sales demonstration dataset"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#D6B36A]" />
          <span>Try Demo Dataset</span>
        </button>

        {/* Export Buttons if active report exists */}
        {hasActiveReport && (
          <div className="hidden sm:flex items-center space-x-2">
            <button
              onClick={onExportPdf}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#0B0D10] bg-[#D6B36A] hover:bg-[#E7C98A] transition-all shadow-sm shadow-[#D6B36A]/10"
              title="Download PDF Intelligence Report"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export PDF</span>
            </button>

            <button
              onClick={onExportExcel}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#F4F0E8] bg-[#151920] hover:bg-[#1E242F] border border-white/10 transition-all"
              title="Download multi-tab Excel summary workbook"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#10B981]" />
              <span>Excel</span>
            </button>
          </div>
        )}

        {/* API Key Status Pill */}
        <button
          onClick={onOpenSettings}
          className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono border transition-all ${
            isApiKeyConfigured
              ? 'text-[#10B981] bg-[#10B981]/10 border-[#10B981]/30 hover:bg-[#10B981]/20'
              : 'text-[#D6B36A] bg-[#D6B36A]/10 border-[#D6B36A]/30 hover:bg-[#D6B36A]/20'
          }`}
          title={isApiKeyConfigured ? 'Gemini API is connected' : 'Click to configure Gemini API Key'}
        >
          <Key className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">
            {isApiKeyConfigured ? 'Gemini 2.5 Active' : 'Configure API Key'}
          </span>
        </button>
      </div>
    </header>
  );
};
