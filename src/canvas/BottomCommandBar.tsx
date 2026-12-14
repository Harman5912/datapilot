import React, { useState, useRef, useCallback } from 'react';
import {
  Paperclip, Send, Sparkles, Database, Terminal, BarChart2,
  Lightbulb, ArrowUp, Loader2, FileCode, CheckCircle, UploadCloud
} from 'lucide-react';
import { useDataPilot } from '../context/DataPilotContext';

interface BottomCommandBarProps {
  onOpenWindow: (type: string, id: string, position: { x: number; y: number }, extra?: any) => void;
}

const QUICK_PROMPTS = [
  { label: '✨ Auto-Analyze Dataset', prompt: 'Analyze our overall performance, identify key growth drivers, anomalies, and risk factors.' },
  { label: '📊 Generate BI Visuals', prompt: 'Build interactive visual charts showing trends and comparisons across key dimensions.' },
  { label: '⚡ Run SQL Query', prompt: 'SELECT * FROM dataset LIMIT 25', isSql: true },
  { label: '💡 Discover Top Insights', prompt: 'Find the top 5 most critical business insights and anomalies in this dataset.' },
  { label: '🛡 Check Data Health', prompt: 'Perform a comprehensive data quality and validation audit.' },
];

export const BottomCommandBar: React.FC<BottomCommandBarProps> = ({ onOpenWindow }) => {
  const {
    workbook,
    activeReport,
    agentState,
    isAgentActive,
    handleFileUpload,
    handleRunAnalysis,
  } = useDataPilot();

  const [input, setInput] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleFileSelected = async (file: File) => {
    try {
      showToast(`Ingesting ${file.name}...`);
      await handleFileUpload(file);
      showToast(`✓ Loaded ${file.name}`);
      onOpenWindow('excelWindow', 'excel', { x: 40, y: 30 });
    } catch (e: any) {
      showToast(`Error: ${e.message}`);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelected(file);
  };

  const handleSubmit = async () => {
    const text = input.trim();
    if (!text) return;

    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    // 1. Detect if it's a SQL query
    const upper = text.toUpperCase();
    if (upper.startsWith('SELECT') || upper.startsWith('WITH')) {
      onOpenWindow('sqlWindow', 'sql', { x: 40, y: 520 }, { initialSql: text });
      showToast('Executing query in SQL Lab...');
      return;
    }

    // 2. If workbook is loaded, run or direct analysis
    if (workbook) {
      showToast(`Agent launching: "${text.slice(0, 35)}..."`);
      onOpenWindow('missionLogWindow', 'missionLog', { x: 1360, y: 30 });
      await handleRunAnalysis(text);
    } else {
      // Direct user to load data or ask Copilot
      showToast('Please upload a document or load demo data first.');
      onOpenWindow('aiAssistantWindow', 'aiAssistant', { x: 900, y: 300 });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 16,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '92%',
        maxWidth: 780,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
      }}
      onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
    >
      {/* Toast Notification */}
      {statusMessage && (
        <div
          style={{
            background: 'rgba(21, 25, 32, 0.95)',
            border: '1px solid rgba(214, 179, 106, 0.3)',
            borderRadius: 20,
            padding: '4px 14px',
            fontSize: 11,
            color: '#D6B36A',
            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
            backdropFilter: 'blur(12px)',
            animation: 'fadeIn 0.2s ease-out',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Sparkles size={11} />
          {statusMessage}
        </div>
      )}

      {/* Suggested Quick Prompt Chips */}
      <div
        style={{
          display: 'flex',
          gap: 6,
          overflowX: 'auto',
          maxWidth: '100%',
          paddingBottom: 2,
          scrollbarWidth: 'none',
        }}
      >
        {QUICK_PROMPTS.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => {
              setInput(qp.prompt);
              if (textareaRef.current) textareaRef.current.focus();
            }}
            style={{
              background: 'rgba(21, 25, 32, 0.85)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: 14,
              padding: '3px 10px',
              fontSize: 10,
              color: '#9299A5',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              backdropFilter: 'blur(10px)',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(214, 179, 106, 0.35)';
              e.currentTarget.style.color = '#F4F0E8';
              e.currentTarget.style.background = 'rgba(28, 34, 43, 0.95)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
              e.currentTarget.style.color = '#9299A5';
              e.currentTarget.style.background = 'rgba(21, 25, 32, 0.85)';
            }}
          >
            {qp.label}
          </button>
        ))}
      </div>

      {/* Main Text Input & Document Upload Bar */}
      <div
        style={{
          width: '100%',
          background: isDragOver
            ? 'rgba(214, 179, 106, 0.12)'
            : isFocused
            ? 'rgba(21, 25, 32, 0.96)'
            : 'rgba(18, 23, 30, 0.92)',
          border: isDragOver
            ? '1.5px dashed #D6B36A'
            : isFocused
            ? '1px solid rgba(214, 179, 106, 0.45)'
            : '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: 16,
          boxShadow: isFocused
            ? '0 16px 48px rgba(0,0,0,0.6), 0 0 24px rgba(214,179,106,0.15)'
            : '0 12px 36px rgba(0,0,0,0.5)',
          backdropFilter: 'blur(20px)',
          padding: '6px 10px 6px 12px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Document Upload Button (Every document type) */}
        <button
          onClick={() => fileInputRef.current?.click()}
          title="Upload any document or spreadsheet (.xlsx, .csv, .json, .txt, .pdf, .tsv, etc.)"
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#9299A5',
            cursor: 'pointer',
            flexShrink: 0,
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(214, 179, 106, 0.15)';
            e.currentTarget.style.color = '#D6B36A';
            e.currentTarget.style.borderColor = 'rgba(214, 179, 106, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
            e.currentTarget.style.color = '#9299A5';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
          }}
        >
          <Paperclip size={16} />
        </button>

        {/* Hidden File Input supporting all document types */}
        <input
          ref={fileInputRef}
          type="file"
          accept="*/*"
          style={{ display: 'none' }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFileSelected(f);
          }}
        />

        {/* Text Input Area */}
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            // auto-grow
            e.target.style.height = 'auto';
            e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
          }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          placeholder={
            workbook
              ? `Direct DATAPILOT — edit objective, ask questions, or write SQL for ${workbook.fileName}...`
              : 'Type an objective, ask anything, or click paperclip to upload any document...'
          }
          rows={1}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#F4F0E8',
            fontSize: 13,
            lineHeight: 1.5,
            resize: 'none',
            maxHeight: 120,
            fontFamily: 'inherit',
          }}
        />

        {/* Mode / Dataset pill */}
        {workbook && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              background: 'rgba(214, 179, 106, 0.1)',
              border: '1px solid rgba(214, 179, 106, 0.2)',
              borderRadius: 8,
              padding: '2px 8px',
              fontSize: 10,
              color: '#D6B36A',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            <Database size={10} />
            <span style={{ maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {workbook.fileName}
            </span>
          </div>
        )}

        {/* Submit / Execute Button */}
        <button
          onClick={handleSubmit}
          disabled={!input.trim() && !isAgentActive}
          title="Send / Execute (Enter)"
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            background: input.trim()
              ? 'linear-gradient(135deg, #D6B36A, #E7C98A)'
              : 'rgba(255, 255, 255, 0.05)',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: input.trim() ? '#0B0D10' : '#9299A5',
            cursor: input.trim() ? 'pointer' : 'default',
            flexShrink: 0,
            transition: 'all 0.15s ease',
            boxShadow: input.trim() ? '0 4px 14px rgba(214, 179, 106, 0.3)' : 'none',
          }}
        >
          {isAgentActive ? (
            <Loader2 size={16} className="animate-spin" color="#D6B36A" />
          ) : (
            <ArrowUp size={16} strokeWidth={2.4} />
          )}
        </button>
      </div>
    </div>
  );
};
