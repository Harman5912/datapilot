import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Key, ChevronDown, Cpu } from 'lucide-react';
import { useAIModels } from '../../context/AIModelContext';
import { AIModelsPanel } from './AIModelsPanel';

const shorten = (value: string, limit = 22) =>
  value.length > limit ? `${value.slice(0, limit - 1)}…` : value;

/**
 * Compact top-right entry point for adding an API key and picking a model.
 * The panel is portalled so the toolbar's overflow/backdrop-filter cannot clip it.
 */
export const AIModelButton: React.FC = () => {
  const { isConfigured, activeProviderName, activeModelLabel, loading } = useAIModels();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const label = isConfigured
    ? activeModelLabel || activeProviderName || 'Model connected'
    : 'Add API Key';

  const title = isConfigured
    ? `${activeProviderName || 'AI provider'} · ${activeModelLabel || activeModelLabel || 'connected'} — click to manage models`
    : 'Add your own API key or connect a local model';

  return (
    <>
      <button
        ref={buttonRef}
        onClick={() => setOpen((v) => !v)}
        title={title}
        aria-haspopup="dialog"
        aria-expanded={open}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          background: isConfigured ? 'rgba(16,185,129,0.10)' : 'rgba(214,179,106,0.12)',
          border: `1px solid ${isConfigured ? 'rgba(16,185,129,0.32)' : 'rgba(214,179,106,0.35)'}`,
          borderRadius: 6,
          padding: '5px 9px',
          cursor: 'pointer',
          color: isConfigured ? '#10B981' : '#D6B36A',
          fontSize: 11,
          fontWeight: 600,
          flexShrink: 0,
          transition: 'background 0.15s ease, border-color 0.15s ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = isConfigured
            ? 'rgba(16,185,129,0.18)'
            : 'rgba(214,179,106,0.2)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = isConfigured
            ? 'rgba(16,185,129,0.10)'
            : 'rgba(214,179,106,0.12)';
        }}
      >
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: loading ? '#9299A5' : isConfigured ? '#10B981' : '#D6B36A',
            boxShadow: isConfigured ? '0 0 7px rgba(16,185,129,0.85)' : 'none',
            display: 'inline-block',
          }}
        />
        {isConfigured ? <Cpu size={11} /> : <Key size={11} />}
        <span style={{ maxWidth: 130, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {shorten(label, 24)}
        </span>
        <ChevronDown
          size={10}
          style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.18s' }}
        />
      </button>

      {open &&
        createPortal(
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 99998 }}
            onMouseDown={() => setOpen(false)}
          >
            <div
              style={{ position: 'fixed', top: 58, right: 12, zIndex: 99999 }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <AIModelsPanel onClose={() => setOpen(false)} />
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
