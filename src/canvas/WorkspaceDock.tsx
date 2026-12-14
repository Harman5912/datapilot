import React from 'react';
import { Database, Layers, Terminal, BarChart2, Lightbulb, ShieldCheck, Activity, MessageCircle, FileText } from 'lucide-react';

const WINDOW_ICONS: Record<string, any> = {
  excel: Database,
  dataProfile: Layers,
  powerbi: BarChart2,
  sql: Terminal,
  insights: Lightbulb,
  dataQuality: ShieldCheck,
  missionLog: Activity,
  aiAssistant: MessageCircle,
  report: FileText,
};

const WINDOW_LABELS: Record<string, string> = {
  excel: 'Spreadsheet',
  dataProfile: 'Data Profile',
  powerbi: 'Power BI Studio',
  sql: 'SQL Lab',
  insights: 'Insights',
  dataQuality: 'Quality',
  missionLog: 'Mission Log',
  aiAssistant: 'AI Assistant',
  report: 'Report',
};

function getWindowInfo(id: string) {
  if (id.startsWith('bi_')) {
    return { label: `Chart ${parseInt(id.split('_')[1]) + 1}`, Icon: BarChart2 };
  }
  return {
    label: WINDOW_LABELS[id] || id,
    Icon: WINDOW_ICONS[id] || Database,
  };
}

interface WorkspaceDockProps {
  minimizedWindows: string[];
  onRestore: (id: string) => void;
}

export const WorkspaceDock: React.FC<WorkspaceDockProps> = ({ minimizedWindows, onRestore }) => {
  if (!minimizedWindows.length) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: 76,
      left: 20,
      display: 'flex',
      gap: 6,
      padding: '5px 10px',
      background: 'rgba(21, 25, 32, 0.95)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      borderRadius: 12,
      boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
      zIndex: 9997,
    }}>
      {minimizedWindows.map(id => {
        const { label, Icon } = getWindowInfo(id);
        return (
          <button
            key={id}
            onClick={() => onRestore(id)}
            title={`Restore ${label}`}
            style={{
              display: 'flex', alignItems: 'center', gap: 5,
              padding: '4px 10px', background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6,
              cursor: 'pointer', color: '#9299A5', fontSize: 11,
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(214,179,106,0.1)'; e.currentTarget.style.color = '#D6B36A'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#9299A5'; }}
          >
            <Icon size={11} />
            {label}
          </button>
        );
      })}
    </div>
  );
};
