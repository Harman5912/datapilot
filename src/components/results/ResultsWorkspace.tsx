import React, { useState } from 'react';
import {
  FileText,
  Lightbulb,
  BarChart3,
  Table,
  ShieldCheck,
  Layers,
  Download,
  FileSpreadsheet,
  ArrowLeft,
  Sparkles,
  Calendar,
  Database
} from 'lucide-react';
import { BIReport } from '../../types/report';
import { SheetProfile } from '../../types/dataset';
import { ExecutiveOverviewTab } from './ExecutiveOverviewTab';
import { KeyInsightsTab } from './KeyInsightsTab';
import { VisualAnalyticsTab } from './VisualAnalyticsTab';
import { DataExplorerTab } from './DataExplorerTab';
import { DataQualityTab } from './DataQualityTab';
import { MethodologyTab } from './MethodologyTab';
import { PowerBIStudioView } from '../powerbi/PowerBIStudioView';
import { SQLStudioView } from '../sql/SQLStudioView';
import { ExcelStudioView } from '../excel/ExcelStudioView';

export type ResultTabType =
  | 'executive'
  | 'insights'
  | 'visuals'
  | 'powerbi'
  | 'sql'
  | 'excel'
  | 'explorer'
  | 'quality'
  | 'methodology';

interface ResultsWorkspaceProps {
  report: BIReport;
  records: Record<string, any>[];
  profile: SheetProfile;
  onExportPdf: () => void;
  onExportExcel: () => void;
  onNewAnalysis: () => void;
}

export const ResultsWorkspace: React.FC<ResultsWorkspaceProps> = ({
  report,
  records,
  profile,
  onExportPdf,
  onExportExcel,
  onNewAnalysis,
}) => {
  const [activeTab, setActiveTab] = useState<ResultTabType>('executive');

  const tabs = [
    { id: 'executive' as ResultTabType, label: 'Executive Overview', icon: FileText },
    { id: 'insights' as ResultTabType, label: 'Key Insights', icon: Lightbulb, count: report.findings.length },
    { id: 'visuals' as ResultTabType, label: 'Visual Analytics', icon: BarChart3, count: report.charts?.length || 0 },
    { id: 'powerbi' as ResultTabType, label: 'Power BI & DAX', icon: BarChart3 },
    { id: 'sql' as ResultTabType, label: 'SQL Studio', icon: Database },
    { id: 'excel' as ResultTabType, label: 'Excel Formulas', icon: FileSpreadsheet },
    { id: 'explorer' as ResultTabType, label: 'Data Explorer', icon: Table },
    { id: 'quality' as ResultTabType, label: 'Data Quality', icon: ShieldCheck, badge: `${report.dataQuality.healthScore}%` },
    { id: 'methodology' as ResultTabType, label: 'Methodology & Evidence', icon: Layers },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Top Report Header Bar */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-[#151920] via-[#1A202A] to-[#151920] border border-[#D6B36A]/30 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-white/8">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-widest text-[#D6B36A] mb-2">
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
              <span>Verified Autonomous Assessment</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#F4F0E8] tracking-tight">
              {report.title}
            </h2>
            <p className="text-sm text-[#9299A5] mt-1 max-w-3xl">
              Objective: <span className="text-[#F4F0E8] italic">"{report.objective}"</span>
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onExportPdf}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold text-[#0B0D10] bg-[#D6B36A] hover:bg-[#E7C98A] transition-all shadow-md shadow-[#D6B36A]/20"
              title="Download formal executive PDF report"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </button>

            <button
              onClick={onExportExcel}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-[#F4F0E8] bg-[#1C222B] hover:bg-[#252C37] border border-white/10 transition-all"
              title="Download multi-worksheet Excel summary workbook"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#10B981]" />
              <span>Download Excel</span>
            </button>

            <button
              onClick={onNewAnalysis}
              className="flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl text-xs font-mono text-[#9299A5] hover:text-[#F4F0E8] bg-[#0B0D10] hover:bg-white/5 border border-white/5 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D6B36A]" />
              <span>New Goal</span>
            </button>
          </div>
        </div>

        {/* Report Meta Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 text-xs font-mono text-[#9299A5]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center space-x-1.5">
              <Database className="w-3.5 h-3.5 text-[#D6B36A]" />
              <span>{report.fileName} ({report.sheetName})</span>
            </span>
            <span>•</span>
            <span>{report.totalRecordsAnalyzed.toLocaleString()} Records</span>
            <span>•</span>
            <span>Generated {new Date(report.createdAt).toLocaleDateString()} {new Date(report.createdAt).toLocaleTimeString()}</span>
          </div>

          <div className="flex items-center space-x-2 text-[#10B981]">
            <ShieldCheck className="w-4 h-4" />
            <span>Audit Score: {report.verification.score}/100 (Deterministic)</span>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center space-x-2 border-b border-white/8 overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-3 rounded-t-xl text-xs font-mono transition-all border-b-2 whitespace-nowrap ${
                isActive
                  ? 'border-[#D6B36A] text-[#F4F0E8] bg-[#151920] font-bold'
                  : 'border-transparent text-[#9299A5] hover:text-[#F4F0E8] hover:bg-white/[0.02]'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-[#D6B36A]' : 'text-current'}`} />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-[#1C222B] text-[#D6B36A] border border-white/5">
                  {tab.count}
                </span>
              )}
              {tab.badge && (
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#10B981]/15 text-[#10B981]">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Tab Content */}
      <div className="pt-2">
        {activeTab === 'executive' && (
          <ExecutiveOverviewTab
            report={report}
            onNavigateTab={(tabId) => setActiveTab(tabId as ResultTabType)}
          />
        )}

        {activeTab === 'insights' && <KeyInsightsTab report={report} />}

        {activeTab === 'visuals' && <VisualAnalyticsTab report={report} />}

        {activeTab === 'powerbi' && (
          <PowerBIStudioView report={report} profile={profile} />
        )}

        {activeTab === 'sql' && (
          <SQLStudioView report={report} records={records} profile={profile} />
        )}

        {activeTab === 'excel' && (
          <ExcelStudioView report={report} profile={profile} />
        )}

        {activeTab === 'explorer' && (
          <DataExplorerTab records={records} profile={profile} />
        )}

        {activeTab === 'quality' && (
          <DataQualityTab profile={profile} report={report} />
        )}

        {activeTab === 'methodology' && <MethodologyTab report={report} />}
      </div>
    </div>
  );
};
