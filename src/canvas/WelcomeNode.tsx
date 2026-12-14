import React, { useCallback, useRef } from 'react';
import { Upload, Cpu, Play, Database, Sparkles, BarChart2, Terminal, FileText, ShieldCheck } from 'lucide-react';
import { useDataPilot } from '../context/DataPilotContext';

const FEATURES = [
  { icon: BarChart2, label: 'Power BI Visuals', color: '#D6B36A' },
  { icon: Terminal, label: 'SQL Lab', color: '#10B981' },
  { icon: Sparkles, label: 'AI Analysis', color: '#6366F1' },
  { icon: ShieldCheck, label: 'Data Quality', color: '#EC4899' },
  { icon: FileText, label: 'PDF / Excel Export', color: '#F59E0B' },
];

export function WelcomeNode({ data }: { data: any }) {
  const { handleFileUpload, handleLoadDemo } = useDataPilot();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = React.useState(false);
  const [hoverDemo, setHoverDemo] = React.useState(false);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  }, [handleFileUpload]);

  return (
    <div
      style={{
        width: 'min(520px, 90vw)',
        boxSizing: 'border-box',
        background: 'linear-gradient(145deg, #131921 0%, #0F1419 100%)',
        border: '1px solid rgba(214,179,106,0.22)',
        borderTop: '1px solid rgba(214,179,106,0.35)',
        borderRadius: 18,
        padding: '32px 28px 26px',
        boxShadow: '0 40px 100px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.04), 0 0 80px rgba(214,179,106,0.05)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 20,
      }}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      {/* AI Core Logo */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        <div style={{ position: 'relative', width: 92, height: 92 }}>
          {/* Orbital ring 1 — slow */}
          <div style={{
            position: 'absolute', inset: 0, borderRadius: '50%',
            border: '1.5px solid rgba(214,179,106,0.35)',
            animation: 'orbit1 5s linear infinite',
          }} />
          {/* Orbital ring 2 — medium reverse */}
          <div style={{
            position: 'absolute', inset: 10, borderRadius: '50%',
            border: '1px solid rgba(214,179,106,0.2)',
            animation: 'orbit2 7s linear infinite reverse',
          }} />
          {/* Orbital ring 3 — fast dashed */}
          <div style={{
            position: 'absolute', inset: 20, borderRadius: '50%',
            border: '1px dashed rgba(214,179,106,0.14)',
            animation: 'orbit1 11s linear infinite',
          }} />
          {/* Core glow */}
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: 92, height: 92, borderRadius: '50%',
            background: 'radial-gradient(circle at 38% 38%, rgba(214,179,106,0.28), rgba(214,179,106,0.05))',
            boxShadow: '0 0 32px rgba(214,179,106,0.22), inset 0 0 20px rgba(214,179,106,0.08)',
          }}>
            <Cpu size={32} color="#D6B36A" strokeWidth={1.5} />
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontSize: 28, fontWeight: 900, color: '#F4F0E8',
            letterSpacing: '-0.03em', lineHeight: 1.1,
          }}>
            DATAPILOT
          </div>
          <div style={{
            fontSize: 12.5, color: '#D6B36A', fontWeight: 500,
            marginTop: 5, letterSpacing: '0.03em',
          }}>
            Turn Data Into Decisions
          </div>
        </div>
      </div>

      {/* Upload dropzone */}
      <div
        className="nodrag"
        style={{
          width: '100%', boxSizing: 'border-box',
          border: `2px dashed ${dragging ? '#D6B36A' : 'rgba(255,255,255,0.1)'}`,
          borderRadius: 13,
          padding: '20px 16px',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
          cursor: 'pointer',
          transition: 'all 0.25s cubic-bezier(0.16,1,0.3,1)',
          background: dragging ? 'rgba(214,179,106,0.07)' : 'rgba(255,255,255,0.025)',
        }}
        onClick={() => fileInputRef.current?.click()}
      >
        <div style={{
          width: 52, height: 52, borderRadius: 13,
          background: dragging ? 'rgba(214,179,106,0.18)' : 'rgba(255,255,255,0.055)',
          border: `1px solid ${dragging ? 'rgba(214,179,106,0.45)' : 'rgba(255,255,255,0.09)'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.2s',
        }}>
          <Upload size={24} color={dragging ? '#D6B36A' : '#9299A5'} strokeWidth={1.5} />
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: '#F4F0E8', lineHeight: 1.4 }}>
            Drop any file here to analyze
          </div>
          <div style={{ fontSize: 11, color: '#9299A5', marginTop: 3.5, lineHeight: 1.5 }}>
            Excel · CSV · JSON · TSV · Text · Any Document
          </div>
        </div>
        <div style={{
          fontSize: 11, color: '#D6B36A', fontWeight: 600,
          background: 'rgba(214,179,106,0.1)',
          padding: '5px 15px', borderRadius: 20,
          border: '1px solid rgba(214,179,106,0.28)',
        }}>
          Browse Files
        </div>
      </div>

      {/* OR divider */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%' }}>
        <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
        <span style={{ fontSize: 11, color: '#9299A5' }}>or try a demo</span>
        <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
      </div>

      {/* Demo button */}
      <button
        className="nodrag"
        onClick={handleLoadDemo}
        onMouseEnter={() => setHoverDemo(true)}
        onMouseLeave={() => setHoverDemo(false)}
        style={{
          width: '100%', boxSizing: 'border-box',
          padding: '13px 16px',
          background: hoverDemo ? 'rgba(214,179,106,0.18)' : 'rgba(214,179,106,0.09)',
          border: `1px solid ${hoverDemo ? 'rgba(214,179,106,0.5)' : 'rgba(214,179,106,0.22)'}`,
          borderRadius: 11,
          cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 12,
          transition: 'all 0.2s ease',
        }}
      >
        <div style={{
          width: 38, height: 38, background: 'rgba(214,179,106,0.15)',
          borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Database size={17} color="#D6B36A" />
        </div>
        <div style={{ textAlign: 'left', flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#D6B36A' }}>
            Try the Demo Dataset
          </div>
          <div style={{ fontSize: 10.5, color: '#9299A5', marginTop: 2 }}>
            Sales data · 500 rows · Multi-region retail analytics
          </div>
        </div>
        <Play size={14} color="#D6B36A" fill="#D6B36A" />
      </button>

      {/* Feature pills */}
      <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', justifyContent: 'center' }}>
        {FEATURES.map(({ icon: Icon, label, color }) => (
          <div
            key={label}
            style={{
              display: 'flex', alignItems: 'center', gap: 5,
              fontSize: 10.5, padding: '4px 10px',
              borderRadius: 20,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.07)',
              color: '#9299A5',
            }}
          >
            <Icon size={11} color={color} />
            {label}
          </div>
        ))}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="*/*"
        style={{ display: 'none' }}
        onChange={e => { const f = e.target.files?.[0]; if (f) handleFileUpload(f); }}
        className="nodrag"
      />
    </div>
  );
}
