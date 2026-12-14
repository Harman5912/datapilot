import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

export interface ProviderModel {
  id: string;
  label: string;
  tag?: string;
  free?: boolean;
}

export interface ProviderInfo {
  id: string;
  name: string;
  kind: 'openai' | 'anthropic' | 'google';
  category: string;
  baseUrl: string;
  docsUrl: string;
  keyUrl: string;
  envKey?: string | null;
  keyHint?: string;
  notes?: string | null;
  usesKey?: boolean;
  isLocal?: boolean;
  models: ProviderModel[];
  hasKey: boolean;
  maskedKey: string | null;
  usesEnvKey: boolean;
  model: string | null;
  isActive: boolean;
}

export interface LocalRuntime {
  id: string;
  name: string;
  baseUrl: string;
  kind: string;
  docsUrl: string;
  supportsStart: boolean;
}

export interface LocalModel {
  id: string;
  label: string;
  sizeBytes?: number;
  sizeLabel?: string | null;
  parameterSize?: string | null;
  quantization?: string | null;
  family?: string | null;
  modifiedAt?: string | null;
  available?: boolean;
  ownedBy?: string | null;
}

export interface OllamaStatus {
  running: boolean;
  host: string;
  version: string | null;
  models: LocalModel[];
  installedCount: number;
  totalSizeBytes: number;
  error: string | null;
  installUrl?: string;
  started?: boolean;
  alreadyRunning?: boolean;
  success?: boolean;
  lastStartLog?: string | null;
}

export interface TestResult {
  success: boolean;
  latencyMs?: number;
  message?: string;
  error?: string;
  reply?: string;
  model?: string;
  provider?: string;
  providerId?: string;
}

interface Snapshot {
  activeProviderId: string | null;
  activeModel: string | null;
  activeProviderName: string | null;
  activeModelLabel: string | null;
  isConfigured: boolean;
  providers: ProviderInfo[];
  localRuntimes: LocalRuntime[];
  saved: string[];
  updated: string;
}

interface AIModelContextValue {
  providers: ProviderInfo[];
  localRuntimes: LocalRuntime[];
  activeProviderId: string | null;
  activeProviderName: string | null;
  activeModel: string | null;
  activeModelLabel: string | null;
  isConfigured: boolean;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  saveProvider: (payload: {
    providerId: string;
    apiKey?: string;
    model?: string;
    baseUrl?: string;
    activate?: boolean;
  }) => Promise<{ ok: boolean; error?: string }>;
  activateProvider: (providerId: string, model?: string) => Promise<{ ok: boolean; error?: string }>;
  removeProvider: (providerId: string) => Promise<{ ok: boolean; error?: string }>;
  testProvider: (payload: {
    providerId: string;
    apiKey?: string;
    model?: string;
    baseUrl?: string;
  }) => Promise<TestResult>;
  ollama: OllamaStatus | null;
  ollamaLoading: boolean;
  refreshOllama: () => Promise<OllamaStatus | null>;
  startOllama: () => Promise<OllamaStatus | null>;
  scanLocalModels: (payload: { baseUrl: string; apiKey?: string; runtimeId?: string }) => Promise<{
    success: boolean;
    models: LocalModel[];
    error?: string;
    host?: string;
  }>;
  pullModel: (model: string) => Promise<{ ok: boolean; jobId?: string; error?: string }>;
  pullJob: { status: string; percent: number; model: string; error?: string | null } | null;
  clearPullJob: () => void;
}

const AIModelContext = createContext<AIModelContextValue | null>(null);

export const useAIModels = () => {
  const ctx = useContext(AIModelContext);
  if (!ctx) throw new Error('useAIModels must be used within AIModelProvider');
  return ctx;
};

async function readJson(res: Response) {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new Error(text.slice(0, 200) || `Unexpected response (${res.status})`);
  }
}

const EMPTY_SNAPSHOT: Snapshot = {
  activeProviderId: null,
  activeModel: null,
  activeProviderName: null,
  activeModelLabel: null,
  isConfigured: false,
  providers: [],
  localRuntimes: [],
  saved: [],
  updated: '',
};

export const AIModelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [snapshot, setSnapshot] = useState<Snapshot>(EMPTY_SNAPSHOT);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ollama, setOllama] = useState<OllamaStatus | null>(null);
  const [ollamaLoading, setOllamaLoading] = useState(false);
  const [pullJob, setPullJob] = useState<AIModelContextValue['pullJob']>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/providers');
      const data = await readJson(res);
      if (!res.ok || !data.success) throw new Error(data.error || 'Could not load providers.');
      setSnapshot({ ...EMPTY_SNAPSHOT, ...data });
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Could not reach the DATAPILOT server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => () => {
    if (pollRef.current) clearInterval(pollRef.current);
  }, []);

  const saveProvider = useCallback<AIModelContextValue['saveProvider']>(async (payload) => {
    try {
      const res = await fetch('/api/providers/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await readJson(res);
      if (!res.ok || !data.success) throw new Error(data.error || 'Could not save this provider.');
      setSnapshot({ ...EMPTY_SNAPSHOT, ...data });
      return { ok: true };
    } catch (err: any) {
      return { ok: false, error: err.message };
    }
  }, []);

  const activateProvider = useCallback<AIModelContextValue['activateProvider']>(async (providerId, model) => {
    try {
      const res = await fetch('/api/providers/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ providerId, model }),
      });
      const data = await readJson(res);
      if (!res.ok || !data.success) throw new Error(data.error || 'Could not activate this provider.');
      setSnapshot({ ...EMPTY_SNAPSHOT, ...data });
      return { ok: true };
    } catch (err: any) {
      return { ok: false, error: err.message };
    }
  }, []);

  const removeProvider = useCallback<AIModelContextValue['removeProvider']>(async (providerId) => {
    try {
      const res = await fetch('/api/providers/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ providerId }),
      });
      const data = await readJson(res);
      if (!res.ok || !data.success) throw new Error(data.error || 'Could not remove this key.');
      setSnapshot({ ...EMPTY_SNAPSHOT, ...data });
      return { ok: true };
    } catch (err: any) {
      return { ok: false, error: err.message };
    }
  }, []);

  const testProvider = useCallback<AIModelContextValue['testProvider']>(async (payload) => {
    try {
      const res = await fetch('/api/providers/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await readJson(res);
      if (!res.ok && !data.error) throw new Error(`Connection test failed (${res.status}).`);
      return data;
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }, []);

  const refreshOllama = useCallback(async () => {
    setOllamaLoading(true);
    try {
      const res = await fetch('/api/ollama/status');
      const data = await readJson(res);
      if (!res.ok || !data.success) throw new Error(data.error || 'Could not reach Ollama.');
      setOllama(data);
      return data as OllamaStatus;
    } catch (err: any) {
      const fallback: OllamaStatus = {
        running: false,
        host: 'http://127.0.0.1:11434',
        version: null,
        models: [],
        installedCount: 0,
        totalSizeBytes: 0,
        error: err.message,
      };
      setOllama(fallback);
      return fallback;
    } finally {
      setOllamaLoading(false);
    }
  }, []);

  const startOllama = useCallback(async () => {
    setOllamaLoading(true);
    try {
      const res = await fetch('/api/ollama/start', { method: 'POST' });
      const data = await readJson(res);
      if (!res.ok) throw new Error(data.error || 'Could not start Ollama.');
      setOllama(data);
      return data as OllamaStatus;
    } catch (err: any) {
      const fallback: OllamaStatus = {
        running: false,
        host: ollama?.host || 'http://127.0.0.1:11434',
        version: null,
        models: [],
        installedCount: 0,
        totalSizeBytes: 0,
        error: err.message,
      };
      setOllama(fallback);
      return fallback;
    } finally {
      setOllamaLoading(false);
    }
  }, [ollama?.host]);

  const scanLocalModels = useCallback<AIModelContextValue['scanLocalModels']>(async (payload) => {
    try {
      const res = await fetch('/api/local/models', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await readJson(res);
      return {
        success: Boolean(data.success) && res.ok,
        models: data.models || [],
        error: data.error,
        host: data.host,
      };
    } catch (err: any) {
      return { success: false, models: [], error: err.message };
    }
  }, []);

  const clearPullJob = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    setPullJob(null);
  }, []);

  const pullModel = useCallback<AIModelContextValue['pullModel']>(async (model) => {
    try {
      const res = await fetch('/api/ollama/pull', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model }),
      });
      const data = await readJson(res);
      if (!res.ok || !data.success) throw new Error(data.error || 'Could not start the download.');
      const job = data.job;
      setPullJob({ status: job.status, percent: job.percent, model: job.model });

      if (pollRef.current) clearInterval(pollRef.current);
      pollRef.current = setInterval(async () => {
        try {
          const pollRes = await fetch(`/api/ollama/pull/${job.id}`);
          const pollData = await readJson(pollRes);
          if (!pollData.success || !pollData.job) return;
          const j = pollData.job;
          setPullJob({ status: j.status, percent: j.percent, model: j.model, error: j.error });
          if (j.status === 'success' || j.status === 'error') {
            if (pollRef.current) {
              clearInterval(pollRef.current);
              pollRef.current = null;
            }
            if (j.status === 'success') refreshOllama();
          }
        } catch {
          /* transient polling error, keep trying */
        }
      }, 1200);

      return { ok: true, jobId: job.id };
    } catch (err: any) {
      return { ok: false, error: err.message };
    }
  }, [refreshOllama]);

  const value = useMemo<AIModelContextValue>(() => ({
    providers: snapshot.providers,
    localRuntimes: snapshot.localRuntimes,
    activeProviderId: snapshot.activeProviderId,
    activeProviderName: snapshot.activeProviderName,
    activeModel: snapshot.activeModel,
    activeModelLabel: snapshot.activeModelLabel,
    isConfigured: snapshot.isConfigured,
    loading,
    error,
    refresh,
    saveProvider,
    activateProvider,
    removeProvider,
    testProvider,
    ollama,
    ollamaLoading,
    refreshOllama,
    startOllama,
    scanLocalModels,
    pullModel,
    pullJob,
    clearPullJob,
  }), [
    snapshot, loading, error, refresh, saveProvider, activateProvider, removeProvider,
    testProvider, ollama, ollamaLoading, refreshOllama, startOllama, scanLocalModels,
    pullModel, pullJob, clearPullJob,
  ]);

  return <AIModelContext.Provider value={value}>{children}</AIModelContext.Provider>;
};
