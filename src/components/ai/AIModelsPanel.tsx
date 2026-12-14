import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  X, Key, Search, Check, Eye, EyeOff, Loader2, RefreshCw, Play, Download,
  HardDrive, Cpu, ExternalLink, ChevronDown, ChevronRight, ShieldCheck,
  Trash2, Zap, AlertCircle, CheckCircle2, Server, Boxes, CircleDot,
} from 'lucide-react';
import { useAIModels, LocalModel, ProviderInfo } from '../../context/AIModelContext';

interface AIModelsPanelProps {
  onClose: () => void;
}

type Tone = 'ok' | 'warn' | 'err' | 'info';
type Message = { tone: Tone; text: string } | null;

const toneStyles: Record<Tone, string> = {
  ok: 'text-[#10B981] bg-[#10B981]/10 border-[#10B981]/25',
  warn: 'text-[#D6B36A] bg-[#D6B36A]/10 border-[#D6B36A]/25',
  err: 'text-[#EF4444] bg-[#EF4444]/10 border-[#EF4444]/25',
  info: 'text-[#9299A5] bg-white/[0.04] border-white/10',
};

const ensureV1 = (baseUrl: string) => {
  const clean = (baseUrl || '').trim().replace(/\/+$/, '');
  if (!clean) return clean;
  return /\/v1$/i.test(clean) ? clean : `${clean}/v1`;
};

const shortModel = (model: string | null) => {
  if (!model) return 'No model';
  const clean = model.replace(/^@/, '').split('/').pop() || model;
  return clean.length > 28 ? `${clean.slice(0, 27)}…` : clean;
};

const StatusDot: React.FC<{ active: boolean; className?: string }> = ({ active, className = '' }) => (
  <span
    className={`inline-block w-1.5 h-1.5 rounded-full ${active ? 'bg-[#10B981] shadow-[0_0_6px_rgba(16,185,129,0.8)]' : 'bg-[#3A4250]'} ${className}`}
  />
);

const ProviderRow: React.FC<{ provider: ProviderInfo; selected: boolean; onClick: () => void }> = ({
  provider, selected, onClick,
}) => {
  const freeCount = provider.models.filter((m) => m.free).length;
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-2.5 py-2 rounded-lg border transition-all group ${
        selected
          ? 'bg-[#D6B36A]/10 border-[#D6B36A]/35'
          : 'bg-transparent border-transparent hover:bg-white/[0.04] hover:border-white/10'
      }`}
    >
      <div className="flex items-center gap-1.5">
        <StatusDot active={provider.hasKey} />
        <span className={`text-[12px] font-semibold truncate ${selected ? 'text-[#F4F0E8]' : 'text-[#C9CDD4]'}`}>
          {provider.name}
        </span>
        {provider.isActive && (
          <span className="ml-auto text-[9px] font-mono text-[#D6B36A] bg-[#D6B36A]/10 px-1 rounded">ACTIVE</span>
        )}
      </div>
      <div className="flex items-center justify-between mt-0.5 pl-3 gap-1">
        <span className="text-[9.5px] text-[#6F7887] truncate">{provider.category}</span>
        {freeCount > 0 ? (
          <span className="text-[9px] font-mono text-[#10B981] flex-shrink-0">{freeCount} free</span>
        ) : (
          <span className="text-[9.5px] font-mono text-[#6F7887] flex-shrink-0">{provider.models.length}m</span>
        )}
      </div>
    </button>
  );
};

export const AIModelsPanel: React.FC<AIModelsPanelProps> = ({ onClose }) => {
  const {
    providers, localRuntimes, activeProviderId, activeModel, activeProviderName,
    activeModelLabel, isConfigured, loading, error, refresh,
    saveProvider, removeProvider, testProvider,
    ollama, ollamaLoading, refreshOllama, startOllama, scanLocalModels,
    pullModel, pullJob, clearPullJob,
  } = useAIModels();

  const [tab, setTab] = useState<'cloud' | 'local'>('cloud');
  const [search, setSearch] = useState('');
  const [freeOnly, setFreeOnly] = useState(false);
  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(null);
  const [modelInput, setModelInput] = useState('');
  const [keyInput, setKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [advanced, setAdvanced] = useState(false);
  const [baseUrlInput, setBaseUrlInput] = useState('');
  const [busy, setBusy] = useState<'save' | 'test' | 'remove' | null>(null);
  const [message, setMessage] = useState<Message>(null);

  // Local tab state
  const [localModel, setLocalModel] = useState<string | null>(null);
  const [localBusy, setLocalBusy] = useState<string | null>(null);
  const [localMessage, setLocalMessage] = useState<Message>(null);
  const [pullInput, setPullInput] = useState('');
  const [showOtherRuntimes, setShowOtherRuntimes] = useState(false);
  const [runtimeId, setRuntimeId] = useState('lmstudio');
  const [localBaseUrl, setLocalBaseUrl] = useState('http://127.0.0.1:1234/v1');
  const [localApiKey, setLocalApiKey] = useState('');
  const [scannedModels, setScannedModels] = useState<LocalModel[]>([]);
  const [scannedFor, setScannedFor] = useState<string | null>(null);
  const autoDetectRef = useRef(false);

  const provider = useMemo(
    () => providers.find((p) => p.id === selectedProviderId) || null,
    [providers, selectedProviderId]
  );

  useEffect(() => {
    if (selectedProviderId || providers.length === 0) return;
    const initial = activeProviderId && providers.some((p) => p.id === activeProviderId)
      ? activeProviderId
      : providers.find((p) => p.id === 'openai')?.id || providers[0].id;
    setSelectedProviderId(initial);
  }, [providers, activeProviderId, selectedProviderId]);

  useEffect(() => {
    if (!provider) return;
    setModelInput(provider.model || provider.models[0]?.id || '');
    setBaseUrlInput(provider.baseUrl || '');
    setKeyInput('');
    setMessage(null);
    setAdvanced(false);
  }, [provider?.id, provider?.model, provider?.baseUrl]);

  useEffect(() => {
    if (!ollama) return;
    if (!localModel || !ollama.models.some((m) => m.id === localModel)) {
      setLocalModel(ollama.models[0]?.id || null);
    }
  }, [ollama, localModel]);

  // Auto-detect (and start) Ollama the first time the Local tab is opened.
  useEffect(() => {
    if (tab !== 'local' || autoDetectRef.current) return;
    autoDetectRef.current = true;
    (async () => {
      const status = await refreshOllama();
      if (status && !status.running) {
        setLocalMessage({ tone: 'info', text: 'Ollama was not running. Starting it automatically…' });
        const started = await startOllama();
        if (started?.running) {
          setLocalMessage({
            tone: 'ok',
            text: `Ollama ${started.version ? `v${started.version}` : ''} is running — ${started.installedCount} model${started.installedCount === 1 ? '' : 's'} available.`,
          });
        } else {
          setLocalMessage({ tone: 'warn', text: started?.error || 'Ollama is not available on this machine.' });
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  useEffect(() => {
    if (pullJob?.status === 'success') {
      setLocalMessage({ tone: 'ok', text: `${pullJob.model} downloaded and ready to use.` });
      setPullInput('');
    } else if (pullJob?.status === 'error') {
      setLocalMessage({ tone: 'err', text: pullJob.error || 'Model download failed.' });
    }
  }, [pullJob?.status, pullJob?.model, pullJob?.error]);

  const totalModels = useMemo(
    () => providers.reduce((n, p) => n + p.models.length, 0),
    [providers]
  );
  const freeModelCount = useMemo(
    () => providers.reduce((n, p) => n + p.models.filter((m) => m.free).length, 0),
    [providers]
  );
  const freeProviderCount = useMemo(
    () => providers.filter((p) => p.models.some((m) => m.free)).length,
    [providers]
  );

  const filteredProviders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return providers.filter((p) => {
      if (freeOnly && !p.models.some((m) => m.free)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.models.some(
          (m) =>
            (!freeOnly || m.free) &&
            (m.label.toLowerCase().includes(q) || m.id.toLowerCase().includes(q))
        )
      );
    });
  }, [providers, search, freeOnly]);

  // In Free mode, never leave the detail pane on a provider without free models.
  useEffect(() => {
    if (!freeOnly) return;
    if (provider && provider.models.some((m) => m.free)) return;
    const firstFree = providers.find((p) => p.models.some((m) => m.free));
    if (firstFree) setSelectedProviderId(firstFree.id);
  }, [freeOnly, provider, providers]);

  // Entering Free mode preselects a zero-cost model for the current provider.
  useEffect(() => {
    if (!freeOnly || !provider) return;
    const freeModels = provider.models.filter((m) => m.free);
    if (freeModels.length === 0) return;
    setModelInput((current) =>
      freeModels.some((m) => m.id === current) ? current : freeModels[0].id
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [freeOnly, provider?.id]);

  const handleSave = useCallback(async () => {
    if (!provider) return;
    if (!modelInput.trim()) {
      setMessage({ tone: 'err', text: 'Choose or type a model ID first.' });
      return;
    }
    if (provider.usesKey && !keyInput.trim() && !provider.hasKey) {
      setMessage({ tone: 'err', text: `Paste your ${provider.name} API key to connect.` });
      return;
    }

    setBusy('save');
    setMessage(null);
    const saved = await saveProvider({
      providerId: provider.id,
      apiKey: keyInput.trim() ? keyInput.trim() : undefined,
      model: modelInput.trim(),
      baseUrl: advanced && baseUrlInput.trim() !== provider.baseUrl ? baseUrlInput.trim() : undefined,
      activate: true,
    });

    if (!saved.ok) {
      setBusy(null);
      setMessage({ tone: 'err', text: saved.error || 'Could not save this provider.' });
      return;
    }

    setKeyInput('');
    setBusy('test');
    const result = await testProvider({
      providerId: provider.id,
      apiKey: keyInput.trim() ? keyInput.trim() : undefined,
      model: modelInput.trim(),
      baseUrl: advanced ? baseUrlInput.trim() : undefined,
    });
    setBusy(null);

    if (result.success) {
      setMessage({
        tone: 'ok',
        text: `Connected — ${provider.name} · ${modelInput.trim()} replied in ${result.latencyMs ?? 0}ms.`,
      });
    } else {
      setMessage({
        tone: 'warn',
        text: `Key saved and activated, but the connection test failed: ${result.error || 'unknown error'}`,
      });
    }
  }, [provider, modelInput, keyInput, advanced, baseUrlInput, saveProvider, testProvider]);

  const handleTest = useCallback(async () => {
    if (!provider) return;
    setBusy('test');
    setMessage(null);
    const result = await testProvider({
      providerId: provider.id,
      apiKey: keyInput.trim() ? keyInput.trim() : undefined,
      model: modelInput.trim() || undefined,
      baseUrl: advanced ? baseUrlInput.trim() : undefined,
    });
    setBusy(null);
    setMessage(
      result.success
        ? { tone: 'ok', text: `${provider.name} answered in ${result.latencyMs ?? 0}ms — key and model are valid.` }
        : { tone: 'err', text: result.error || 'Connection test failed.' }
    );
  }, [provider, keyInput, modelInput, advanced, baseUrlInput, testProvider]);

  const handleRemove = useCallback(async () => {
    if (!provider) return;
    if (!confirm(`Remove the saved ${provider.name} API key?`)) return;
    setBusy('remove');
    const result = await removeProvider(provider.id);
    setBusy(null);
    setMessage(
      result.ok
        ? { tone: 'info', text: `${provider.name} key removed.` }
        : { tone: 'err', text: result.error || 'Could not remove this key.' }
    );
  }, [provider, removeProvider]);

  const activateLocalModel = useCallback(async (
    providerId: string,
    baseUrl: string,
    modelId: string,
    apiKey?: string
  ) => {
    setLocalBusy(modelId);
    setLocalMessage(null);
    const normalized = ensureV1(baseUrl);
    const saved = await saveProvider({
      providerId,
      model: modelId,
      baseUrl: normalized,
      apiKey: apiKey || undefined,
      activate: true,
    });
    if (!saved.ok) {
      setLocalBusy(null);
      setLocalMessage({ tone: 'err', text: saved.error || 'Could not activate this local model.' });
      return;
    }
    const result = await testProvider({ providerId, model: modelId, baseUrl: normalized, apiKey });
    setLocalBusy(null);
    setLocalMessage(
      result.success
        ? { tone: 'ok', text: `${modelId} is active — local inference confirmed in ${result.latencyMs ?? 0}ms.` }
        : { tone: 'warn', text: `Model selected, but it did not answer: ${result.error || 'unknown error'}` }
    );
  }, [saveProvider, testProvider]);

  const handleScanLocal = useCallback(async () => {
    setLocalBusy('scan');
    setLocalMessage(null);
    setScannedModels([]);
    const result = await scanLocalModels({
      baseUrl: localBaseUrl.trim(),
      apiKey: localApiKey.trim() || undefined,
      runtimeId,
    });
    setLocalBusy(null);
    setScannedFor(localBaseUrl.trim());
    if (result.success) {
      setScannedModels(result.models);
      setLocalMessage({
        tone: result.models.length ? 'ok' : 'warn',
        text: result.models.length
          ? `Found ${result.models.length} model${result.models.length === 1 ? '' : 's'} at ${result.host || localBaseUrl}.`
          : 'The runtime responded but reported no models.',
      });
    } else {
      setLocalMessage({ tone: 'err', text: result.error || 'Could not reach that local runtime.' });
    }
  }, [localBaseUrl, localApiKey, runtimeId, scanLocalModels]);

  const handlePull = useCallback(async () => {
    if (!pullInput.trim()) return;
    setLocalMessage(null);
    const result = await pullModel(pullInput.trim());
    if (!result.ok) setLocalMessage({ tone: 'err', text: result.error || 'Could not start the download.' });
  }, [pullInput, pullModel]);

  const activeSummary = isConfigured && activeProviderName
    ? `${activeProviderName}${activeModelLabel ? ` · ${activeModelLabel}` : ''}`
    : 'Add an API key to connect a model';

  const selectedLocal = ollama?.models.find((m) => m.id === localModel) || null;
  const runtime = localRuntimes.find((r) => r.id === runtimeId);
  const pulling = pullJob && pullJob.status !== 'success' && pullJob.status !== 'error';

  return (
    <div
      className="w-[min(96vw,600px)] rounded-2xl border border-white/10 bg-[#0E1218]/[0.99] shadow-[0_28px_90px_rgba(0,0,0,0.75)] overflow-hidden flex flex-col"
      style={{ maxHeight: 'calc(100vh - 76px)', backdropFilter: 'blur(24px)' }}
      onClick={(e) => e.stopPropagation()}
      role="dialog"
      aria-label="AI model settings"
    >
      {/* Header */}
      <div className="px-4 pt-3.5 pb-3 border-b border-white/[0.07] bg-gradient-to-r from-[#D6B36A]/[0.07] to-transparent">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#D6B36A]/12 border border-[#D6B36A]/25 flex items-center justify-center flex-shrink-0">
            <Cpu size={15} className="text-[#D6B36A]" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-[13px] font-bold text-[#F4F0E8] tracking-tight">AI Models</h2>
              <span className="text-[9px] font-mono text-[#6F7887] border border-white/10 rounded px-1 py-[1px]">
                {providers.length || 50} PROVIDERS · {totalModels || '—'} MODELS
              </span>
            </div>
            <p className="text-[10.5px] text-[#9299A5] truncate mt-0.5">{activeSummary}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#9299A5] hover:text-[#F4F0E8] hover:bg-white/5 transition-colors"
            aria-label="Close AI model settings"
          >
            <X size={15} />
          </button>
        </div>

        <div className="flex items-center gap-1 mt-3">
          {[
            { id: 'cloud' as const, label: 'Cloud APIs', icon: Key },
            { id: 'local' as const, label: 'Local Models', icon: HardDrive },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                tab === t.id
                  ? 'bg-[#1C222B] text-[#F4F0E8] border border-white/10'
                  : 'text-[#9299A5] border border-transparent hover:text-[#F4F0E8] hover:bg-white/[0.04]'
              }`}
            >
              <t.icon size={11.5} className={tab === t.id ? 'text-[#D6B36A]' : ''} />
              {t.label}
              {t.id === 'local' && ollama?.running && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              )}
            </button>
          ))}
          <button
            onClick={() => refresh()}
            title="Refresh provider catalog"
            className="ml-auto p-1.5 rounded-lg text-[#6F7887] hover:text-[#F4F0E8] hover:bg-white/5"
          >
            <RefreshCw size={11.5} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {error && (
          <div className="m-3 p-2.5 rounded-lg border border-[#EF4444]/25 bg-[#EF4444]/10 text-[11px] text-[#EF4444] flex items-start gap-2">
            <AlertCircle size={13} className="mt-[1px] flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {tab === 'cloud' && (
          <div className="p-3">
            <div className="flex gap-1.5 mb-3">
              <div className="relative flex-1">
                <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6F7887]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search providers or models (Gemini 3.5, Claude, free…)…"
                  className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#0B0D10] border border-white/10 text-[11px] text-[#F4F0E8] placeholder-[#6F7887] focus:outline-none focus:border-[#D6B36A]/50"
                />
              </div>
              <button
                onClick={() => setFreeOnly((v) => !v)}
                title={freeOnly ? 'Show all models' : `Show only zero-cost models (${freeModelCount})`}
                className={`flex items-center gap-1.5 px-2.5 rounded-lg border text-[10px] font-semibold transition-all flex-shrink-0 ${
                  freeOnly
                    ? 'bg-[#10B981]/12 border-[#10B981]/40 text-[#10B981]'
                    : 'bg-[#0B0D10] border-white/10 text-[#9299A5] hover:text-[#10B981] hover:border-[#10B981]/30'
                }`}
              >
                <Zap size={11} />
                Free
                <span className={`font-mono text-[9px] rounded px-1 ${freeOnly ? 'bg-[#10B981]/20' : 'bg-white/[0.06]'}`}>
                  {freeModelCount}
                </span>
              </button>
            </div>

            {freeOnly && (
              <div className="mb-3 px-2.5 py-1.5 rounded-lg border border-[#10B981]/25 bg-[#10B981]/[0.07] text-[10px] text-[#10B981] flex items-center gap-1.5">
                <Zap size={10} className="flex-shrink-0" />
                Free mode · {freeModelCount} zero-cost models across {freeProviderCount} providers. A free API key may still be required.
              </div>
            )}

            {!provider ? (
              <div className="py-10 text-center text-[11px] text-[#9299A5]">
                {loading ? 'Loading provider catalog…' : 'No providers match that search.'}
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Provider list */}
                <div className="sm:w-[188px] flex-shrink-0">
                  <div className="flex items-center justify-between px-1 mb-1">
                    <span className="text-[9px] font-mono uppercase tracking-wider text-[#6F7887]">
                      Providers ({filteredProviders.length})
                    </span>
                  </div>
                  <div className="h-[236px] sm:h-[318px] overflow-y-auto pr-1 space-y-0.5">
                    {filteredProviders.map((p) => (
                      <ProviderRow
                        key={p.id}
                        provider={p}
                        selected={p.id === provider.id}
                        onClick={() => setSelectedProviderId(p.id)}
                      />
                    ))}
                  </div>
                </div>

                {/* Provider detail */}
                <div className="flex-1 min-w-0 sm:border-l sm:border-white/[0.07] sm:pl-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-[13.5px] font-bold text-[#F4F0E8] truncate">{provider.name}</h3>
                        {provider.isActive && (
                          <span className="text-[8.5px] font-mono text-[#D6B36A] bg-[#D6B36A]/10 border border-[#D6B36A]/25 rounded px-1">ACTIVE</span>
                        )}
                      </div>
                      <p className="text-[9.5px] text-[#6F7887] mt-0.5">
                        {provider.category} · {provider.models.length} models ·{' '}
                        {provider.usesKey ? (provider.hasKey ? 'key saved' : 'key required') : 'key optional'}
                      </p>
                    </div>
                    <a
                      href={provider.keyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-0.5 text-[9.5px] text-[#D6B36A] hover:underline flex-shrink-0 mt-1"
                    >
                      Get key <ExternalLink size={8.5} />
                    </a>
                  </div>

                  {provider.notes && (
                    <p className="mt-1.5 text-[9.5px] leading-relaxed text-[#D6B36A]/85 bg-[#D6B36A]/[0.06] border border-[#D6B36A]/15 rounded px-2 py-1">
                      {provider.notes}
                    </p>
                  )}

                  {/* Models */}
                  <div className="mt-2.5">
                    <label className="text-[9px] font-mono uppercase tracking-wider text-[#6F7887] block mb-1.5">
                      {freeOnly ? `Free models (${provider.models.filter((m) => m.free).length})` : 'Latest models'}
                    </label>
                    <div className="flex flex-wrap gap-1.5 max-h-[150px] overflow-y-auto pr-1">
                      {(freeOnly ? provider.models.filter((m) => m.free) : provider.models).map((m) => {
                        const selected = modelInput === m.id;
                        return (
                          <button
                            key={m.id}
                            onClick={() => setModelInput(m.id)}
                            className={`text-left px-2 py-1 rounded-md border transition-all ${
                              selected
                                ? 'bg-[#D6B36A]/15 border-[#D6B36A]/45 text-[#F4F0E8]'
                                : 'bg-white/[0.03] border-white/[0.08] text-[#B9BFC9] hover:border-[#D6B36A]/30 hover:text-[#F4F0E8]'
                            }`}
                          >
                            <span className="text-[10px] font-medium leading-tight flex items-center gap-1">
                              {m.free && <span className="w-1 h-1 rounded-full bg-[#10B981] flex-shrink-0" />}
                              <span className="truncate">{m.label}</span>
                            </span>
                            <span className="text-[8px] font-mono text-[#6F7887] block leading-tight mt-0.5">
                              {m.tag || m.id}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <input
                      value={modelInput}
                      onChange={(e) => setModelInput(e.target.value)}
                      placeholder="Or type any model ID"
                      className="mt-1.5 w-full px-2.5 py-1.5 rounded-md bg-[#0B0D10] border border-white/10 text-[10px] font-mono text-[#F4F0E8] placeholder-[#6F7887] focus:outline-none focus:border-[#D6B36A]/50"
                    />
                  </div>

                  {/* API key */}
                  <div className="mt-2.5">
                    <label className="text-[9px] font-mono uppercase tracking-wider text-[#6F7887] block mb-1">
                      {provider.usesKey ? 'API key' : 'API key (optional)'}
                      {provider.usesEnvKey && (
                        <span className="ml-1.5 text-[#10B981] normal-case tracking-normal text-[9px]">
                          env key detected
                        </span>
                      )}
                    </label>
                    <div className="relative">
                      <Key size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6F7887]" />
                      <input
                        type={showKey ? 'text' : 'password'}
                        value={keyInput}
                        onChange={(e) => setKeyInput(e.target.value)}
                        placeholder={
                          provider.maskedKey
                            ? `Saved: ${provider.maskedKey} — type to replace`
                            : provider.keyHint || 'Paste API key'
                        }
                        spellCheck={false}
                        autoComplete="off"
                        className="w-full pl-8 pr-16 py-2 rounded-lg bg-[#0B0D10] border border-white/10 text-[10.5px] font-mono text-[#F4F0E8] placeholder-[#6F7887] focus:outline-none focus:border-[#D6B36A]/50"
                      />
                      <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                        <button
                          onClick={() => setShowKey((v) => !v)}
                          className="p-1 rounded text-[#6F7887] hover:text-[#F4F0E8]"
                          title={showKey ? 'Hide key' : 'Show key'}
                        >
                          {showKey ? <EyeOff size={11} /> : <Eye size={11} />}
                        </button>
                        {provider.hasKey && provider.usesKey && (
                          <button
                            onClick={handleRemove}
                            disabled={busy === 'remove'}
                            className="p-1 rounded text-[#6F7887] hover:text-[#EF4444]"
                            title="Remove saved key"
                          >
                            {busy === 'remove' ? <Loader2 size={11} className="animate-spin" /> : <Trash2 size={11} />}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Advanced */}
                  <button
                    onClick={() => setAdvanced((v) => !v)}
                    className="mt-2 flex items-center gap-1 text-[9.5px] text-[#6F7887] hover:text-[#B9BFC9]"
                  >
                    {advanced ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
                    Advanced · base URL
                  </button>
                  {advanced && (
                    <input
                      value={baseUrlInput}
                      onChange={(e) => setBaseUrlInput(e.target.value)}
                      placeholder="https://api.provider.com/v1"
                      spellCheck={false}
                      className="mt-1 w-full px-2.5 py-1.5 rounded-md bg-[#0B0D10] border border-white/10 text-[10px] font-mono text-[#F4F0E8] placeholder-[#6F7887] focus:outline-none focus:border-[#D6B36A]/50"
                    />
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 mt-2.5">
                    <button
                      onClick={handleSave}
                      disabled={busy !== null}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-r from-[#D6B36A] to-[#E7C98A] text-[#0B0D10] text-[11px] font-bold hover:brightness-110 disabled:opacity-50 transition-all"
                    >
                      {busy === 'save' ? <Loader2 size={11} className="animate-spin" /> : <Zap size={11} />}
                      {busy === 'save' ? 'Saving…' : 'Save & Activate'}
                    </button>
                    <button
                      onClick={handleTest}
                      disabled={busy !== null}
                      className="flex items-center gap-1 px-2.5 py-2 rounded-lg bg-[#1C222B] border border-white/10 text-[10.5px] font-medium text-[#C9CDD4] hover:border-[#D6B36A]/35 hover:text-[#F4F0E8] disabled:opacity-50"
                    >
                      {busy === 'test' ? <Loader2 size={11} className="animate-spin" /> : <CircleDot size={11} />}
                      Test
                    </button>
                  </div>

                  {message && (
                    <div className={`mt-2 p-2 rounded-lg border text-[10px] leading-relaxed ${toneStyles[message.tone]}`}>
                      {message.text}
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-2 text-[9px] text-[#6F7887]">
                    <span className="flex items-center gap-1">
                      <ShieldCheck size={9.5} /> Keys stay on your DATAPILOT server
                    </span>
                    <a href={provider.docsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#D6B36A]">
                      Docs ↗
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'local' && (
          <div className="p-3 space-y-3">
            {/* Ollama status */}
            <div className="rounded-xl border border-white/[0.08] bg-[#12161D] overflow-hidden">
              <div className="flex items-center gap-2 px-3 py-2.5">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center border ${
                  ollama?.running
                    ? 'bg-[#10B981]/10 border-[#10B981]/25 text-[#10B981]'
                    : 'bg-white/[0.04] border-white/10 text-[#9299A5]'
                }`}>
                  <Server size={13} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[12px] font-bold text-[#F4F0E8]">Ollama</span>
                    <StatusDot active={Boolean(ollama?.running)} />
                    <span className={`text-[9px] font-mono ${ollama?.running ? 'text-[#10B981]' : 'text-[#9299A5]'}`}>
                      {ollamaLoading ? 'checking…' : ollama?.running ? `running${ollama.version ? ` · v${ollama.version}` : ''}` : 'stopped'}
                    </span>
                  </div>
                  <p className="text-[9px] font-mono text-[#6F7887] truncate">
                    {ollama?.host || 'http://127.0.0.1:11434'}
                    {ollama?.running ? ` · ${ollama.installedCount} model${ollama.installedCount === 1 ? '' : 's'} installed` : ''}
                  </p>
                </div>
                {!ollama?.running ? (
                  <button
                    onClick={async () => {
                      setLocalMessage({ tone: 'info', text: 'Starting Ollama…' });
                      const started = await startOllama();
                      setLocalMessage(
                        started?.running
                          ? { tone: 'ok', text: `Ollama is running — ${started.installedCount} model(s) detected.` }
                          : { tone: 'err', text: started?.error || 'Could not start Ollama.' }
                      );
                    }}
                    disabled={ollamaLoading}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-[#D6B36A] to-[#E7C98A] text-[#0B0D10] text-[10px] font-bold disabled:opacity-50"
                  >
                    {ollamaLoading ? <Loader2 size={10} className="animate-spin" /> : <Play size={10} fill="#0B0D10" />}
                    Start Ollama
                  </button>
                ) : (
                  <button
                    onClick={async () => {
                      const s = await refreshOllama();
                      setLocalMessage(
                        s.running
                          ? { tone: 'ok', text: `${s.installedCount} model(s) installed and available.` }
                          : { tone: 'warn', text: 'Ollama stopped responding.' }
                      );
                    }}
                    disabled={ollamaLoading}
                    className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white/[0.05] border border-white/10 text-[9.5px] text-[#C9CDD4] hover:border-[#D6B36A]/30 disabled:opacity-50"
                  >
                    <RefreshCw size={10} className={ollamaLoading ? 'animate-spin' : ''} />
                    Check
                  </button>
                )}
              </div>

              {localMessage && (
                <div className={`mx-3 mb-2 px-2 py-1.5 rounded-md border text-[10px] leading-relaxed ${toneStyles[localMessage.tone]}`}>
                  {localMessage.text}
                </div>
              )}

              {ollama?.running && (
                <div className="px-3 pb-2.5">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[9px] font-mono uppercase tracking-wider text-[#6F7887]">
                      Installed models · all checked
                    </span>
                    {ollama.totalSizeBytes > 0 && (
                      <span className="text-[9px] font-mono text-[#6F7887]">
                        {(ollama.totalSizeBytes / 1024 / 1024 / 1024).toFixed(1)} GB total
                      </span>
                    )}
                  </div>

                  {ollama.models.length === 0 ? (
                    <div className="px-3 py-4 rounded-lg border border-dashed border-white/10 text-center text-[10px] text-[#9299A5]">
                      No local models installed yet. Download one below to get started.
                    </div>
                  ) : (
                    <div className="space-y-1 max-h-[178px] overflow-y-auto pr-1">
                      {ollama.models.map((m) => {
                        const selected = localModel === m.id;
                        const isActive = activeProviderId === 'ollama' && activeModel === m.id;
                        return (
                          <button
                            key={m.id}
                            onClick={() => setLocalModel(m.id)}
                            className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-all ${
                              selected
                                ? 'bg-[#D6B36A]/10 border-[#D6B36A]/40'
                                : 'bg-white/[0.025] border-white/[0.07] hover:border-white/15'
                            }`}
                          >
                            <span className={`w-3 h-3 rounded-full border flex items-center justify-center flex-shrink-0 ${
                              selected ? 'border-[#D6B36A] bg-[#D6B36A]' : 'border-[#4A5361]'
                            }`}>
                              {selected && <Check size={8} className="text-[#0B0D10]" strokeWidth={3.5} />}
                            </span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[11px] font-semibold text-[#F4F0E8] truncate">{m.label}</span>
                                {isActive && (
                                  <span className="text-[8px] font-mono text-[#D6B36A] bg-[#D6B36A]/10 border border-[#D6B36A]/25 rounded px-1">
                                    ACTIVE
                                  </span>
                                )}
                              </div>
                              <p className="text-[8.5px] font-mono text-[#6F7887] truncate">
                                {[m.parameterSize, m.quantization, m.sizeLabel].filter(Boolean).join(' · ') || m.id}
                              </p>
                            </div>
                            <span className="flex items-center gap-0.5 text-[8.5px] font-mono text-[#10B981] flex-shrink-0">
                              <CheckCircle2 size={9} /> available
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {ollama.models.length > 0 && (
                    <button
                      onClick={() => localModel && activateLocalModel('ollama', ollama.host, localModel)}
                      disabled={!localModel || localBusy !== null}
                      className="mt-2 w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-r from-[#D6B36A] to-[#E7C98A] text-[#0B0D10] text-[11px] font-bold disabled:opacity-50"
                    >
                      {localBusy === localModel ? <Loader2 size={11} className="animate-spin" /> : <Zap size={11} />}
                      {localBusy === localModel ? 'Connecting…' : `Use ${selectedLocal?.label || 'selected model'}`}
                    </button>
                  )}

                  {/* Pull a new model */}
                  <div className="mt-2.5 pt-2.5 border-t border-white/[0.07]">
                    <label className="text-[9px] font-mono uppercase tracking-wider text-[#6F7887] block mb-1">
                      Download a model
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        value={pullInput}
                        onChange={(e) => setPullInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handlePull(); }}
                        placeholder="e.g. llama3.2, qwen3:8b, deepseek-r1:7b"
                        spellCheck={false}
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#0B0D10] border border-white/10 text-[10px] font-mono text-[#F4F0E8] placeholder-[#6F7887] focus:outline-none focus:border-[#D6B36A]/50"
                      />
                      <button
                        onClick={handlePull}
                        disabled={Boolean(pulling) || !pullInput.trim()}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1C222B] border border-white/10 text-[10px] text-[#C9CDD4] hover:border-[#D6B36A]/35 disabled:opacity-40"
                      >
                        {pulling ? <Loader2 size={10} className="animate-spin" /> : <Download size={10} />}
                        Pull
                      </button>
                    </div>
                    {pulling && pullJob && (
                      <div className="mt-1.5">
                        <div className="flex items-center justify-between text-[8.5px] font-mono text-[#9299A5] mb-1">
                          <span className="truncate">{pullJob.model} · {pullJob.status}</span>
                          <span>{pullJob.percent}%</span>
                        </div>
                        <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#D6B36A] to-[#E7C98A] transition-all"
                            style={{ width: `${Math.max(2, pullJob.percent)}%` }}
                          />
                        </div>
                      </div>
                    )}
                    {pullJob && (pullJob.status === 'success' || pullJob.status === 'error') && (
                      <button onClick={clearPullJob} className="mt-1 text-[8.5px] text-[#6F7887] hover:text-[#D6B36A]">
                        Clear download status
                      </button>
                    )}
                  </div>
                </div>
              )}

              {!ollama?.running && !ollamaLoading && (
                <div className="px-3 pb-2.5">
                  <p className="text-[10px] text-[#9299A5] leading-relaxed">
                    Ollama isn't running. Use <span className="text-[#F4F0E8]">Start Ollama</span> and DATAPILOT will
                    launch it, wait for the API, and list every installed model automatically.
                  </p>
                  <a
                    href={ollama?.installUrl || 'https://ollama.com/download'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 text-[9.5px] text-[#D6B36A] hover:underline"
                  >
                    Don't have it? Install Ollama <ExternalLink size={9} />
                  </a>
                </div>
              )}
            </div>

            {/* Other local runtimes */}
            <div className="rounded-xl border border-white/[0.08] bg-[#12161D] overflow-hidden">
              <button
                onClick={() => setShowOtherRuntimes((v) => !v)}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-left hover:bg-white/[0.02]"
              >
                <Boxes size={13} className="text-[#D6B36A]" />
                <div className="flex-1">
                  <span className="text-[11px] font-bold text-[#F4F0E8]">Other local runtimes</span>
                  <p className="text-[9px] text-[#6F7887]">LM Studio, vLLM, llama.cpp, LocalAI, Jan, custom endpoints</p>
                </div>
                {showOtherRuntimes ? <ChevronDown size={12} className="text-[#6F7887]" /> : <ChevronRight size={12} className="text-[#6F7887]" />}
              </button>

              {showOtherRuntimes && (
                <div className="px-3 pb-3 space-y-2">
                  <div className="grid grid-cols-[1fr_1.3fr] gap-1.5">
                    <select
                      value={runtimeId}
                      onChange={(e) => {
                        const id = e.target.value;
                        setRuntimeId(id);
                        const r = localRuntimes.find((x) => x.id === id);
                        if (r) setLocalBaseUrl(r.baseUrl);
                        setScannedModels([]);
                        setScannedFor(null);
                      }}
                      className="px-2 py-1.5 rounded-lg bg-[#0B0D10] border border-white/10 text-[10px] text-[#F4F0E8] focus:outline-none focus:border-[#D6B36A]/50"
                    >
                      {localRuntimes.filter((r) => r.id !== 'ollama').map((r) => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                      ))}
                    </select>
                    <input
                      value={localBaseUrl}
                      onChange={(e) => setLocalBaseUrl(e.target.value)}
                      placeholder="http://127.0.0.1:1234/v1"
                      spellCheck={false}
                      className="px-2 py-1.5 rounded-lg bg-[#0B0D10] border border-white/10 text-[10px] font-mono text-[#F4F0E8] placeholder-[#6F7887] focus:outline-none focus:border-[#D6B36A]/50"
                    />
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      value={localApiKey}
                      onChange={(e) => setLocalApiKey(e.target.value)}
                      placeholder="API key (optional)"
                      spellCheck={false}
                      className="flex-1 px-2 py-1.5 rounded-lg bg-[#0B0D10] border border-white/10 text-[10px] font-mono text-[#F4F0E8] placeholder-[#6F7887] focus:outline-none focus:border-[#D6B36A]/50"
                    />
                    <button
                      onClick={handleScanLocal}
                      disabled={localBusy === 'scan'}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1C222B] border border-white/10 text-[10px] text-[#C9CDD4] hover:border-[#D6B36A]/35 disabled:opacity-50"
                    >
                      {localBusy === 'scan' ? <Loader2 size={10} className="animate-spin" /> : <Search size={10} />}
                      Scan models
                    </button>
                  </div>

                  {scannedModels.length > 0 && (
                    <>
                      <div className="space-y-1 max-h-[170px] overflow-y-auto pr-1">
                        {scannedModels.map((m) => (
                          <div
                            key={m.id}
                            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.025] border border-white/[0.07]"
                          >
                            <CheckCircle2 size={11} className="text-[#10B981] flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="text-[10.5px] font-medium text-[#F4F0E8] truncate">{m.label || m.id}</p>
                              <p className="text-[8.5px] font-mono text-[#6F7887] truncate">
                                {scannedFor} · available
                              </p>
                            </div>
                            <button
                              onClick={() => activateLocalModel(runtimeId, localBaseUrl, m.id, localApiKey.trim() || undefined)}
                              disabled={localBusy !== null}
                              className="text-[9.5px] font-semibold px-2 py-1 rounded-md bg-[#D6B36A]/12 border border-[#D6B36A]/30 text-[#D6B36A] hover:bg-[#D6B36A]/20 disabled:opacity-50"
                            >
                              {localBusy === m.id ? 'Connecting…' : 'Use'}
                            </button>
                          </div>
                        ))}
                      </div>
                      {runtime?.docsUrl && (
                        <a
                          href={runtime.docsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[9px] text-[#6F7887] hover:text-[#D6B36A]"
                        >
                          {runtime.name} setup guide <ExternalLink size={8.5} />
                        </a>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-[9px] text-[#6F7887] px-0.5">
              <ShieldCheck size={9.5} className="text-[#10B981]" />
              Local models run entirely on this machine — no API key, no data leaves your network.
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-3 py-2 border-t border-white/[0.07] bg-[#0B0D10]/60 flex items-center justify-between text-[9px] font-mono text-[#6F7887]">
        <span className="flex items-center gap-1">
          <Cpu size={9} />
          {isConfigured ? activeSummary : 'Deterministic engine active until a model is selected'}
        </span>
        <span>ESC to close</span>
      </div>
    </div>
  );
};
