import React from 'react';
import {
  LayoutDashboard,
  Sparkles,
  History,
  Table,
  Lightbulb,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  Database,
  Activity,
  Layers,
  CheckCircle2,
  Cpu,
  Bot,
  BarChart3,
  Code2,
  FileSpreadsheet
} from 'lucide-react';
import { AgentStage } from '../../types/agent';

export type NavView =
  | 'overview'
  | 'new_analysis'
  | 'copilot'
  | 'powerbi'
  | 'sql_studio'
  | 'excel_studio'
  | 'history'
  | 'explorer'
  | 'insights'
  | 'reports'
  | 'settings';

interface SidebarProps {
  currentView: NavView;
  onSelectView: (view: NavView) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  agentStage: AgentStage;
  activeDatasetName?: string;
  hasActiveReport: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  isCollapsed,
  onToggleCollapse,
  agentStage,
  activeDatasetName,
  hasActiveReport,
}) => {
  const navItems = [
    { id: 'overview' as NavView, label: 'Overview', icon: LayoutDashboard },
    { id: 'new_analysis' as NavView, label: 'New Analysis', icon: Sparkles, highlight: true },
    { id: 'copilot' as NavView, label: 'AI Data Copilot', icon: Bot, highlight: true },
    { id: 'powerbi' as NavView, label: 'Power BI Studio', icon: BarChart3 },
    { id: 'sql_studio' as NavView, label: 'SQL Studio', icon: Database },
    { id: 'excel_studio' as NavView, label: 'Excel Modeling', icon: FileSpreadsheet },
    { id: 'explorer' as NavView, label: 'Data Explorer', icon: Table, disabled: !activeDatasetName },
    { id: 'insights' as NavView, label: 'Key Insights', icon: Lightbulb, disabled: !hasActiveReport },
    { id: 'reports' as NavView, label: 'Executive Report', icon: FileText, disabled: !hasActiveReport },
    { id: 'history' as NavView, label: 'Analysis History', icon: History },
    { id: 'settings' as NavView, label: 'Settings & AI', icon: Settings },
  ];

  const getAgentStatusBadge = () => {
    switch (agentStage) {
      case 'inspecting':
      case 'understanding':
      case 'planning':
      case 'executing':
      case 'interpreting':
      case 'verifying':
        return {
          label: 'AGENT ACTIVE',
          color: 'text-[#D6B36A] bg-[#D6B36A]/10 border-[#D6B36A]/30',
          dot: 'bg-[#D6B36A] animate-ping',
        };
      case 'completed':
        return {
          label: 'INSIGHTS READY',
          color: 'text-[#10B981] bg-[#10B981]/10 border-[#10B981]/30',
          dot: 'bg-[#10B981]',
        };
      case 'failed':
        return {
          label: 'ERROR',
          color: 'text-[#EF4444] bg-[#EF4444]/10 border-[#EF4444]/30',
          dot: 'bg-[#EF4444]',
        };
      default:
        return {
          label: 'SYSTEM IDLE',
          color: 'text-[#9299A5] bg-[#1C222B] border-white/5',
          dot: 'bg-[#9299A5]',
        };
    }
  };

  const status = getAgentStatusBadge();

  return (
    <aside
      className={`relative flex flex-col border-r border-white/8 bg-[#0E1116] transition-all duration-300 z-30 select-none ${
        isCollapsed ? 'w-20' : 'w-68'
      } min-h-screen`}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between p-5 border-b border-white/8">
        {!isCollapsed ? (
          <div className="flex items-center space-x-3">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-[#1C222B] to-[#12161D] border border-[#D6B36A]/40 shadow-lg shadow-[#D6B36A]/10">
              <Cpu className="w-5 h-5 text-[#D6B36A]" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#D6B36A] shadow-[0_0_8px_#D6B36A]" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-lg font-bold tracking-wider font-mono text-[#F4F0E8]">DATA</span>
                <span className="text-lg font-bold tracking-wider font-mono text-[#D6B36A]">PILOT</span>
              </div>
              <p className="text-[10px] uppercase tracking-widest text-[#9299A5] font-medium">Turn Data Into Decisions</p>
            </div>
          </div>
        ) : (
          <div className="mx-auto">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-[#1C222B] border border-[#D6B36A]/40">
              <Cpu className="w-5 h-5 text-[#D6B36A]" />
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#D6B36A]" />
            </div>
          </div>
        )}

        <button
          onClick={onToggleCollapse}
          className="hidden md:flex items-center justify-center w-7 h-7 rounded-lg text-[#9299A5] hover:text-[#F4F0E8] hover:bg-white/5 transition-colors"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Agent Live Status Indicator */}
      <div className="px-3.5 py-4 border-b border-white/8">
        {!isCollapsed ? (
          <div className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-mono font-medium ${status.color}`}>
            <div className="flex items-center space-x-2">
              <span className="relative flex h-2 w-2">
                <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${status.dot}`} />
                <span className={`relative inline-flex rounded-full h-2 w-2 ${status.dot}`} />
              </span>
              <span>{status.label}</span>
            </div>
            <Activity className="w-3.5 h-3.5 opacity-70" />
          </div>
        ) : (
          <div className="flex justify-center" title={status.label}>
            <span className="relative flex h-3 w-3">
              <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${status.dot}`} />
              <span className={`relative inline-flex rounded-full h-3 w-3 ${status.dot}`} />
            </span>
          </div>
        )}
      </div>

      {/* Navigation List */}
      <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          const isDisabled = item.disabled;

          return (
            <button
              key={item.id}
              onClick={() => !isDisabled && onSelectView(item.id)}
              disabled={isDisabled}
              title={isCollapsed ? item.label : undefined}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-[#D6B36A]/15 to-transparent text-[#F4F0E8] border border-[#D6B36A]/30 shadow-sm'
                  : isDisabled
                  ? 'text-[#9299A5]/40 cursor-not-allowed opacity-50'
                  : 'text-[#9299A5] hover:text-[#F4F0E8] hover:bg-white/5'
              } ${isCollapsed ? 'justify-center px-0' : ''}`}
            >
              <Icon
                className={`w-5 h-5 flex-shrink-0 ${
                  isActive ? 'text-[#D6B36A]' : item.highlight ? 'text-[#D6B36A]/80' : 'text-current'
                }`}
              />
              {!isCollapsed && (
                <div className="flex-1 text-left flex items-center justify-between">
                  <span>{item.label}</span>
                  {item.highlight && !isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D6B36A]" />
                  )}
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* Active Dataset Footer Summary */}
      {!isCollapsed && activeDatasetName && (
        <div className="p-3 m-3 rounded-xl bg-[#151920] border border-white/8 text-xs">
          <div className="flex items-center space-x-2 text-[#9299A5] mb-1 font-mono uppercase text-[10px] tracking-wider">
            <Database className="w-3.5 h-3.5 text-[#D6B36A]" />
            <span>Active Dataset</span>
          </div>
          <p className="text-[#F4F0E8] font-medium truncate" title={activeDatasetName}>
            {activeDatasetName}
          </p>
        </div>
      )}

      {/* User / Agent Architecture Badge */}
      <div className="p-3 border-t border-white/8 text-[11px] text-[#9299A5]">
        {!isCollapsed ? (
          <div className="flex items-center justify-between px-2">
            <span className="font-mono text-[10px] text-[#9299A5]">DATAPILOT v1.0</span>
            <span className="text-[#D6B36A] font-mono text-[10px]">Gemini Flash Engine</span>
          </div>
        ) : (
          <div className="text-center font-mono text-[10px] text-[#D6B36A]">DP</div>
        )}
      </div>
    </aside>
  );
};
