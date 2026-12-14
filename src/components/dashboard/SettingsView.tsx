import React, { useState, useEffect } from 'react';
import {
  Key,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Database,
  Cpu,
  RefreshCw,
  Trash2,
  ExternalLink,
  Lock,
  Layers
} from 'lucide-react';

interface SettingsViewProps {
  onClearHistory: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onClearHistory }) => {
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [isConfigured, setIsConfigured] = useState(false);
  const [maskedKey, setMaskedKey] = useState<string | null>(null);
  const [modelName, setModelName] = useState('gemini-2.5-flash');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Load API Key status from server
  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/agent/status');
      if (res.ok) {
        const data = await res.json();
        setIsConfigured(data.isConfigured);
        setMaskedKey(data.maskedKey);
        if (data.model) setModelName(data.model);
      }
    } catch (err) {
      console.warn('Could not fetch server agent status:', err);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleSaveApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMessage(null);

    try {
      const res = await fetch('/api/agent/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: apiKeyInput }),
      });

      if (res.ok) {
        const data = await res.json();
        setIsConfigured(data.isConfigured);
        setMaskedKey(data.maskedKey);
        setApiKeyInput('');
        setStatusMessage(
          data.isConfigured
            ? 'Gemini API Key successfully verified and configured.'
            : 'Gemini API Key cleared. Local deterministic engine active.'
        );
      } else {
        setStatusMessage('Failed to update configuration on server.');
      }
    } catch (err: any) {
      setStatusMessage(`Error updating configuration: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="pb-6 border-b border-white/8">
        <h2 className="text-2xl font-bold text-[#F4F0E8] tracking-tight">
          System Settings & AI Architecture
        </h2>
        <p className="text-sm text-[#9299A5] mt-1">
          Configure your Google Gemini connection and review privacy & deterministic execution settings.
        </p>
      </div>

      {/* Gemini API Key Section */}
      <div className="p-6 md:p-8 rounded-2xl bg-[#151920] border border-white/8 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-[#1C222B] text-[#D6B36A] border border-white/5">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#F4F0E8]">
                Google Gemini API Connection
              </h3>
              <p className="text-xs text-[#9299A5] mt-0.5">
                Current Model: <span className="font-mono text-[#D6B36A]">{modelName}</span>
              </p>
            </div>
          </div>

          <div
            className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-mono border ${
              isConfigured
                ? 'text-[#10B981] bg-[#10B981]/10 border-[#10B981]/30'
                : 'text-[#D6B36A] bg-[#D6B36A]/10 border-[#D6B36A]/30'
            }`}
          >
            {isConfigured ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>ACTIVE ({maskedKey})</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-3.5 h-3.5" />
                <span>HEURISTIC FALLBACK ACTIVE</span>
              </>
            )}
          </div>
        </div>

        <p className="text-xs text-[#9299A5] leading-relaxed">
          DATAPILOT connects directly via the official <span className="font-mono text-[#F4F0E8]">@google/genai</span> SDK on your backend server. If no API key is specified, DATAPILOT operates on its verified local deterministic heuristics engine so all analysis workflows function seamlessly.
        </p>

        {/* Key Input Form */}
        <form onSubmit={handleSaveApiKey} className="space-y-4">
          <div>
            <label className="text-xs font-mono text-[#9299A5] uppercase tracking-wider block mb-2">
              {isConfigured ? 'Update Gemini API Key' : 'Enter Gemini API Key'}
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder={isConfigured ? `Current key: ${maskedKey} (enter new key to replace)` : 'AIzaSy...'}
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#0B0D10] border border-white/10 focus:border-[#D6B36A] text-xs font-mono text-[#F4F0E8] placeholder-[#9299A5]/40 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2.5 rounded-xl text-xs font-semibold text-[#0B0D10] bg-[#D6B36A] hover:bg-[#E7C98A] transition-all disabled:opacity-50"
              >
                {isSaving ? 'Verifying...' : 'Save & Connect'}
              </button>
            </div>
          </div>

          {statusMessage && (
            <div className="p-3 rounded-lg bg-[#0B0D10] border border-white/5 text-xs font-mono text-[#D6B36A]">
              {statusMessage}
            </div>
          )}
        </form>

        <div className="pt-2 flex items-center justify-between text-[11px] text-[#9299A5]">
          <span>Need an API key? Get one free from Google AI Studio</span>
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1 text-[#D6B36A] hover:underline"
          >
            <span>Google AI Studio</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Data Privacy & Security Architecture */}
      <div className="p-6 md:p-8 rounded-2xl bg-[#151920] border border-white/8 space-y-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-[#1C222B] text-[#10B981] border border-white/5">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#F4F0E8]">
              Data Privacy & Architecture Guarantees
            </h3>
            <p className="text-xs text-[#9299A5] mt-0.5">
              Client-First Security Protocol
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs text-[#9299A5] leading-relaxed">
          <div className="p-3.5 rounded-xl bg-[#0B0D10] border border-white/5 flex items-start space-x-3">
            <CheckCircle2 className="w-4 h-4 text-[#10B981] flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#F4F0E8]">Spreadsheets Parsed In Browser: </strong>
              <span>Your actual workbook files (.xlsx, .csv) are ingested and kept in client-side memory during the session. They are never transmitted as raw file dumps to external servers.</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0B0D10] border border-white/5 flex items-start space-x-3">
            <CheckCircle2 className="w-4 h-4 text-[#10B981] flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#F4F0E8]">Mathematical Calculations Executed Locally: </strong>
              <span>Arithmetic, outliers, distributions, correlations, and groupings are computed using JavaScript. Gemini does not hallucinate math; it receives verified calculation results.</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0B0D10] border border-white/5 flex items-start space-x-3">
            <CheckCircle2 className="w-4 h-4 text-[#10B981] flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#F4F0E8]">Minimal Information Disclosure: </strong>
              <span>Only column names, high-level aggregate summaries, and calculated tool evidence are submitted to Gemini for interpretation and executive synthesis.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Local Storage & Cache Controls */}
      <div className="p-6 rounded-2xl bg-[#151920] border border-white/8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-[#F4F0E8]">Local Analysis Archive</h4>
          <p className="text-xs text-[#9299A5] mt-0.5">
            Clear all saved reports and local session preferences stored in your browser.
          </p>
        </div>

        <button
          onClick={() => {
            if (confirm('Clear all local analysis history and report cache?')) {
              onClearHistory();
              alert('Local history cleared.');
            }
          }}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-mono text-[#EF4444] bg-[#EF4444]/10 hover:bg-[#EF4444]/20 border border-[#EF4444]/30 transition-all self-start sm:self-auto"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Local Cache</span>
        </button>
      </div>
    </div>
  );
};
