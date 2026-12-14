import React from 'react';
import { NodeResizer } from '@xyflow/react';
import { X, Minus, Maximize2, Minimize2, GripHorizontal } from 'lucide-react';

export interface WorkspaceWindowProps {
  windowId: string;
  title: string;
  icon: React.ReactNode;
  accentColor?: string;
  children: React.ReactNode;
  minimized?: boolean;
  onMinimize?: () => void;
  onClose?: () => void;
  onFocus?: () => void;
  defaultWidth?: number;
  defaultHeight?: number;
  minWidth?: number;
  minHeight?: number;
}

export const WorkspaceWindow: React.FC<WorkspaceWindowProps> = ({
  windowId, title, icon, accentColor = '#D6B36A',
  children, minimized, onMinimize, onClose, onFocus,
  defaultWidth = 680, defaultHeight = 460,
  minWidth = 300, minHeight = 200,
}) => {
  const [maximized, setMaximized] = React.useState(false);
  const [hovered, setHovered] = React.useState<'min' | 'max' | 'close' | null>(null);

  const computedWidth = maximized
    ? Math.min(typeof window !== 'undefined' ? window.innerWidth - 20 : 1600, 1800)
    : defaultWidth;
  const computedHeight = maximized
    ? (typeof window !== 'undefined' ? window.innerHeight - 60 : 900)
    : (minimized ? 44 : defaultHeight);

  return (
    <div
      style={{
        width: computedWidth,
        height: computedHeight,
        maxWidth: maximized ? 'none' : 'min(96vw, 1600px)',
        maxHeight: minimized ? 44 : (maximized ? 'none' : 'min(90vh, 980px)'),
        position: 'relative',
        background: 'linear-gradient(145deg, #131A22 0%, #0F141A 100%)',
        border: `1px solid ${accentColor}1E`,
        borderTop: `1px solid ${accentColor}30`,
        borderRadius: maximized ? 14 : 11,
        boxShadow: `0 24px 72px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.045), inset 0 1px 0 rgba(255,255,255,0.055)`,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        backdropFilter: 'blur(18px)',
        boxSizing: 'border-box',
        transition: minimized
          ? 'height 0.28s cubic-bezier(0.16,1,0.3,1)'
          : 'box-shadow 0.2s ease',
      }}
      onClick={onFocus}
    >
      {/* NodeResizer – only shown when neither maximized nor minimized */}
      {!maximized && !minimized && (
        <NodeResizer
          minWidth={minWidth}
          minHeight={minHeight}
          handleStyle={{
            width: 10, height: 10,
            background: accentColor,
            border: `1.5px solid #0F141A`,
            borderRadius: 3,
            opacity: 0.6,
            zIndex: 10,
          }}
          lineStyle={{
            border: `1.5px solid ${accentColor}40`,
            opacity: 0.7,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* ── Title Bar ── Drag handle for the window ── */}
      <div
        className="window-drag-handle"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          padding: '0 10px 0 13px',
          height: 44,
          minHeight: 44,
          flexShrink: 0,
          borderBottom: minimized ? 'none' : '1px solid rgba(255,255,255,0.058)',
          background: `linear-gradient(90deg, ${accentColor}12 0%, transparent 55%)`,
          cursor: 'grab',
          userSelect: 'none',
        }}
      >
        {/* Grip indicator */}
        <GripHorizontal size={13} color={accentColor} style={{ opacity: 0.42, flexShrink: 0, pointerEvents: 'none' }} />

        {/* Window icon */}
        <div style={{ color: accentColor, display: 'flex', alignItems: 'center', flexShrink: 0, pointerEvents: 'none' }}>
          {icon}
        </div>

        {/* Title text */}
        <span style={{
          flex: 1,
          fontSize: 11.5,
          fontWeight: 700,
          color: '#E9E5DD',
          letterSpacing: '0.008em',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
        }}>
          {title}
        </span>

        {/* ── Window control buttons – nodrag prevents initiating drag ── */}
        <div
          className="nodrag"
          style={{ display: 'flex', gap: 5, alignItems: 'center', pointerEvents: 'auto' }}
          onMouseDown={e => e.stopPropagation()}
        >
          {/* Minimize */}
          <button
            onClick={e => { e.stopPropagation(); onMinimize?.(); }}
            onMouseEnter={() => setHovered('min')}
            onMouseLeave={() => setHovered(null)}
            style={{
              ...ctrlBtn,
              background: hovered === 'min' ? '#F9B800' : 'rgba(255,255,255,0.09)',
            }}
            title="Minimize"
          >
            <Minus size={9} color={hovered === 'min' ? '#1a1200' : '#9299A5'} />
          </button>

          {/* Maximize / Restore */}
          <button
            onClick={e => { e.stopPropagation(); setMaximized(m => !m); }}
            onMouseEnter={() => setHovered('max')}
            onMouseLeave={() => setHovered(null)}
            style={{
              ...ctrlBtn,
              background: hovered === 'max' ? '#28C941' : 'rgba(255,255,255,0.09)',
            }}
            title={maximized ? 'Restore' : 'Maximize'}
          >
            {maximized
              ? <Minimize2 size={9} color={hovered === 'max' ? '#001a05' : '#9299A5'} />
              : <Maximize2 size={9} color={hovered === 'max' ? '#001a05' : '#9299A5'} />
            }
          </button>

          {/* Close */}
          <button
            onClick={e => { e.stopPropagation(); onClose?.(); }}
            onMouseEnter={() => setHovered('close')}
            onMouseLeave={() => setHovered(null)}
            style={{
              ...ctrlBtn,
              background: hovered === 'close' ? '#FF5F57' : 'rgba(255,255,255,0.09)',
            }}
            title="Close"
          >
            <X size={9} color={hovered === 'close' ? '#fff' : '#9299A5'} />
          </button>
        </div>
      </div>

      {/* ── Content area – explicitly marked nodrag so interactions never drag the window ── */}
      {!minimized && (
        <div className="nodrag" style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          {children}
        </div>
      )}
    </div>
  );
};

const ctrlBtn: React.CSSProperties = {
  width: 21,
  height: 21,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: 'none',
  borderRadius: '50%',
  cursor: 'pointer',
  flexShrink: 0,
  transition: 'background 0.12s ease',
};
