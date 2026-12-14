import React, { useState, useRef, useCallback } from 'react';
import {
  LayoutGrid, ChevronDown, Database, BarChart2, Terminal,
  Lightbulb, ShieldCheck, Activity, MessageCircle, FileText,
  ZoomIn, ZoomOut, Maximize2, Download, Save, Cpu, Upload,
  Play, Settings, Layers
} from 'lucide-react';
import { useDataPilot } from '../context/DataPilotContext';
import { AIModelButton } from '../components/ai/AIModelButton';

interface FloatingToolbarProps {
  onOpenWindow: (type: string, id: string, position: { x: number; y: number }, extra?: any) => void;
  onFitView: () => void;
}

const WINDOW_MENU: { label: string; type: string; id: string; icon: any; pos: { x: number; y: number }; extra?: any }[] = [
  { label: 'Spreadsheet', type: 'excelWindow', id: 'excel', icon: Database, pos: { x: 40, y: 30 } },
  { label: 'Data Profile', type: 'dataProfileWindow', id: 'dataProfile', icon: Layers, pos: { x: 860, y: 30 } },
  { label: 'Mission Log', type: 'missionLogWindow', id: 'missionLog', icon: Activity, pos: { x: 1360, y: 30 } },
  { label: 'SQL Lab', type: 'sqlWindow', id: 'sql', icon: Terminal, pos: { x: 40, y: 520 } },
  { label: 'AI Insights', type: 'insightsWindow', id: 'insights', icon: Lightbulb, pos: { x: 860, y: 520 } },
  { label: 'Data Quality', type: 'dataQualityWindow', id: 'dataQuality', icon: ShieldCheck, pos: { x: 1360, y: 520 } },
  { label: 'Power BI Studio', type: 'powerBIWindow', id: 'powerbi', icon: BarChart2, pos: { x: 40, y: 1010 } },
  { label: 'Full Report', type: 'reportWindow', id: 'report', icon: FileText, pos: { x: 960, y: 1010 } },
];

export const FloatingToolbar: React.FC<FloatingToolbarProps> = ({ onOpenWindow, onFitView }) => {
  const { workbook, activeReport, agentState, isAgentActive, handleFileUpload, handleLoadDemo, handleExportPdf, handleExportExcel, handleRunAnalysis, customObjective, setCustomObjective } = useDataPilot();
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [objectiveOpen, setObjectiveOpen] = useState(false);
  const [objectiveText, setObjectiveText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  }, [handleFileUpload]);

  const stageColors: Record<string, string> = {
    idle: '#9299A5', inspecting: '#D6B36A', understanding: '#D6B36A',
    planning: '#D6B36A', executing: '#10B981', interpreting: '#10B981',
    verifying: '#10B981', completed: '#10B981', failed: '#EF4444', cancelled: '#9299A5',
  };
  const stageColor = stageColors[agentState.stage] || '#9299A5';

  return (
    <>
      <div
        style={{
          position: 'fixed',
          top: 0, left: 0, right: 0,
          minHeight: 52,
          background: 'rgba(21,25,32,0.95)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'nowrap',
          overflowX: 'auto',
          padding: '0 16px',
          gap: 12,
          zIndex: 9999,
          boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
        }}
        onDragOver={e => e.preventDefault()}
        onDrop={handleDrop}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginRight: 8 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 6,
            background: 'linear-gradient(135deg,#D6B36A,#E7C98A)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Cpu size={14} color="#0B0D10" strokeWidth={2.5} />
          </div>
          <span style={{ fontWeight: 800, fontSize: 14, color: '#F4F0E8', letterSpacing: '-0.02em' }}>DATAPILOT</span>
        </div>

        <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.08)' }} />

        {/* Dataset pill */}
        {workbook ? (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'rgba(214,179,106,0.1)', border: '1px solid rgba(214,179,106,0.25)',
            borderRadius: 20, padding: '3px 10px',
          }}>
            <Database size={11} color="#D6B36A" />
            <span style={{ fontSize: 11, color: '#D6B36A', fontWeight: 600 }}>{workbook.fileName}</span>
            <span style={{ fontSize: 10, color: '#9299A5' }}>·</span>
            <span style={{ fontSize: 10, color: '#9299A5' }}>{workbook.sheets[workbook.activeSheetName]?.records.length.toLocaleString()} rows</span>
          </div>
        ) : (
          <button
            onClick={() => fileInputRef.current?.click()}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 20, padding: '3px 12px', cursor: 'pointer', color: '#9299A5', fontSize: 11,
            }}
          >
            <Upload size={11} />
            <span>Upload Data</span>
          </button>
        )}

        {/* Agent status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
          <span style={{
            width: 7, height: 7, borderRadius: '50%',
            background: stageColor,
            boxShadow: isAgentActive ? `0 0 8px ${stageColor}` : 'none',
            display: 'inline-block',
            animation: isAgentActive ? 'ping 1.5s ease-in-out infinite' : 'none',
          }} />
          <span style={{ fontSize: 11, color: '#9299A5' }}>{agentState.stageLabel}</span>
        </div>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Add Window */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setAddMenuOpen(!addMenuOpen)}
            style={{
              display: 'flex', alignItems: 'center', gap: 5,
              background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 6, padding: '5px 10px', cursor: 'pointer', color: '#F4F0E8', fontSize: 11,
            }}
          >
            <LayoutGrid size={12} />
            <span>Add Window</span>
            <ChevronDown size={11} style={{ transform: addMenuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
          </button>
          {addMenuOpen && (
            <div style={{
              position: 'absolute', top: '100%', right: 0, marginTop: 4,
              background: '#151920', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 8, padding: 4, minWidth: 180, zIndex: 10000,
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            }}>
              {WINDOW_MENU.map(w => (
                <button
                  key={w.id}
                  onClick={() => { onOpenWindow(w.type, w.id, w.pos, w.extra); setAddMenuOpen(false); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8, width: '100%',
                    padding: '7px 10px', borderRadius: 5, border: 'none',
                    background: 'transparent', cursor: 'pointer', color: '#F4F0E8', fontSize: 12,
                    textAlign: 'left',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(214,179,106,0.1)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <w.icon size={13} color="#D6B36A" />
                  {w.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Run Analysis */}
        {workbook && (
          <button
            onClick={() => setObjectiveOpen(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: 5,
              background: 'linear-gradient(135deg,#D6B36A,#E7C98A)',
              border: 'none', borderRadius: 6, padding: '5px 12px',
              cursor: 'pointer', color: '#0B0D10', fontSize: 11, fontWeight: 700,
            }}
          >
            <Play size={11} fill="#0B0D10" />
            <span>Run Analysis</span>
          </button>
        )}

        {/* Demo */}
        {!workbook && (
          <button
            onClick={handleLoadDemo}
            style={{
              background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)',
              borderRadius: 6, padding: '5px 10px', cursor: 'pointer', color: '#10B981', fontSize: 11,
            }}
          >
            Try Demo
          </button>
        )}

        {/* Export */}
        {activeReport && (
          <div style={{ display: 'flex', gap: 4 }}>
            <button onClick={handleExportPdf} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, padding: '5px 8px', cursor: 'pointer', color: '#9299A5', fontSize: 11 }}>PDF</button>
            <button onClick={handleExportExcel} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, padding: '5px 8px', cursor: 'pointer', color: '#9299A5', fontSize: 11 }}>Excel</button>
          </div>
        )}

        {/* Fit View */}
        <button
          onClick={onFitView}
          title="Fit Canvas"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, padding: '5px 8px', cursor: 'pointer', color: '#9299A5' }}
        >
          <Maximize2 size={13} />
        </button>

        {/* AI model & API key manager — pinned to the far top-right */}
        <AIModelButton />
      </div>

      {/* Objective modal */}
      {objectiveOpen && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 99999,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }} onClick={() => setObjectiveOpen(false)}>
          <div style={{
            background: '#151920', border: '1px solid rgba(214,179,106,0.3)',
            borderRadius: 12, padding: 24, width: 540, boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
          }} onClick={e => e.stopPropagation()}>
            <h3 style={{ color: '#D6B36A', fontWeight: 700, marginBottom: 8, fontSize: 16 }}>Analysis Objective</h3>
            <p style={{ color: '#9299A5', fontSize: 12, marginBottom: 16 }}>Tell the AI agent what to analyze. Be specific for better results.</p>
            <textarea
              value={objectiveText}
              onChange={e => setObjectiveText(e.target.value)}
              placeholder="e.g. Analyze sales performance by region and identify top products..."
              autoFocus
              style={{
                width: '100%', minHeight: 100, background: '#0B0D10',
                border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8,
                padding: '10px 12px', color: '#F4F0E8', fontSize: 13, resize: 'vertical',
                outline: 'none', fontFamily: 'inherit',
                boxSizing: 'border-box',
              }}
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 12, justifyContent: 'flex-end' }}>
              <button onClick={() => setObjectiveOpen(false)} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6, padding: '8px 16px', color: '#9299A5', cursor: 'pointer', fontSize: 12 }}>Cancel</button>
              <button
                onClick={() => {
                  if (objectiveText.trim()) {
                    handleRunAnalysis(objectiveText.trim());
                    setObjectiveOpen(false);
                  }
                }}
                style={{ background: 'linear-gradient(135deg,#D6B36A,#E7C98A)', border: 'none', borderRadius: 6, padding: '8px 20px', color: '#0B0D10', fontWeight: 700, cursor: 'pointer', fontSize: 12 }}
              >
                Launch Agent
              </button>
            </div>
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="*/*"
        style={{ display: 'none' }}
        onChange={e => { const f = e.target.files?.[0]; if (f) handleFileUpload(f); }}
      />
    </>
  );
};
