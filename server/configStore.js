const fs = require('fs');
const path = require('path');
const { getProvider, getCatalog, LOCAL_RUNTIMES } = require('./providers');

const DATA_DIR = path.join(__dirname, 'data');
const CONFIG_PATH = path.join(DATA_DIR, 'provider-config.json');

const EMPTY_STATE = {
  activeProviderId: null,
  activeModel: null,
  providers: {},
};

let state = loadState();

function loadState() {
  try {
    if (!fs.existsSync(CONFIG_PATH)) return { ...EMPTY_STATE, providers: {} };
    const raw = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
    return {
      activeProviderId: raw.activeProviderId || null,
      activeModel: raw.activeModel || null,
      providers: raw.providers && typeof raw.providers === 'object' ? raw.providers : {},
    };
  } catch (err) {
    console.warn('[DATAPILOT] Could not read provider config, starting fresh:', err.message);
    return { ...EMPTY_STATE, providers: {} };
  }
}

function persist() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${CONFIG_PATH}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(state, null, 2), { mode: 0o600 });
    fs.renameSync(tmp, CONFIG_PATH);
  } catch (err) {
    console.warn('[DATAPILOT] Could not persist provider config:', err.message);
  }
}

function maskKey(key) {
  if (!key) return null;
  if (key.length <= 8) return `${key.slice(0, 2)}${'•'.repeat(Math.max(1, key.length - 2))}`;
  return `${key.slice(0, 4)}…${key.slice(-4)}`;
}

function validProvider(id) {
  return getProvider(id);
}

/** Key lookup: saved key first, then provider-specific environment variable. */
function resolveApiKey(providerId) {
  const saved = state.providers[providerId]?.apiKey;
  if (saved) return saved;
  const provider = validProvider(providerId);
  if (provider?.envKey && process.env[provider.envKey]) {
    return process.env[provider.envKey];
  }
  return '';
}

function resolveBaseUrl(providerId) {
  const saved = state.providers[providerId]?.baseUrl;
  if (saved) return saved.replace(/\/+$/, '');
  return (validProvider(providerId)?.baseUrl || '').replace(/\/+$/, '');
}

function resolveModel(providerId) {
  const saved = state.providers[providerId]?.model;
  if (saved) return saved;
  const provider = validProvider(providerId);
  return provider?.models?.[0]?.id || null;
}

function getProviderRuntime(providerId) {
  const provider = validProvider(providerId);
  if (!provider) return null;
  const apiKey = resolveApiKey(providerId);
  const baseUrl = resolveBaseUrl(providerId);
  const model = resolveModel(providerId);
  return {
    id: provider.id,
    name: provider.name,
    kind: provider.kind,
    apiKey,
    baseUrl,
    model,
    authHeader: provider.authHeader || 'Authorization',
    authPrefix: provider.authPrefix !== undefined ? provider.authPrefix : 'Bearer ',
    requiresKey: provider.usesKey !== false,
    isLocal: Boolean(provider.isLocal) || provider.category === 'Local',
  };
}

/** Config used for every AI request, falling back to env-configured providers. */
function getActiveRuntime() {
  if (state.activeProviderId) {
    const runtime = getProviderRuntime(state.activeProviderId);
    if (runtime) {
      return {
        ...runtime,
        model: state.activeModel || runtime.model,
        hasKey: Boolean(runtime.apiKey),
      };
    }
  }

  // Environment-only setup: pick the first provider that has a key available.
  for (const provider of getCatalog()) {
    if (provider.envKey && process.env[provider.envKey]) {
      const runtime = getProviderRuntime(provider.id);
      if (runtime) return { ...runtime, hasKey: Boolean(runtime.apiKey) };
    }
  }
  return null;
}

function hasUsableConfig() {
  const runtime = getActiveRuntime();
  if (!runtime) return false;
  return Boolean(runtime.isLocal || runtime.apiKey);
}

function setProviderConfig({ providerId, apiKey, model, baseUrl, activate }) {
  const provider = validProvider(providerId);
  if (!provider) {
    const err = new Error(`Unknown provider "${providerId}".`);
    err.status = 400;
    throw err;
  }

  const entry = state.providers[providerId] || {};
  if (apiKey !== undefined) {
    entry.apiKey = typeof apiKey === 'string' ? apiKey.trim() : '';
  }
  if (model !== undefined) {
    if (typeof model !== 'string' || !model.trim()) {
      const err = new Error('Model ID cannot be empty.');
      err.status = 400;
      throw err;
    }
    entry.model = model.trim();
  }
  if (baseUrl !== undefined) {
    const cleaned = typeof baseUrl === 'string' ? baseUrl.trim() : '';
    if (cleaned && !/^https?:\/\//i.test(cleaned)) {
      const err = new Error('Base URL must start with http:// or https://');
      err.status = 400;
      throw err;
    }
    entry.baseUrl = cleaned || undefined;
  }
  entry.updatedAt = new Date().toISOString();
  state.providers[providerId] = entry;

  const effectiveModel = entry.model || provider.models?.[0]?.id || null;
  if (activate !== false) {
    state.activeProviderId = providerId;
    state.activeModel = effectiveModel;
  }
  persist();
  return getSnapshot();
}

function removeProviderConfig(providerId) {
  delete state.providers[providerId];
  if (state.activeProviderId === providerId) {
    state.activeProviderId = null;
    state.activeModel = null;
  }
  persist();
  return getSnapshot();
}

function activate(providerId, model) {
  const provider = validProvider(providerId);
  if (!provider) {
    const err = new Error(`Unknown provider "${providerId}".`);
    err.status = 400;
    throw err;
  }
  const runtime = getProviderRuntime(providerId);
  const targetModel = (model && model.trim()) || runtime?.model || provider.models?.[0]?.id;
  if (!targetModel) {
    const err = new Error('No model selected for this provider.');
    err.status = 400;
    throw err;
  }
  state.providers[providerId] = { ...(state.providers[providerId] || {}), model: targetModel };
  state.activeProviderId = providerId;
  state.activeModel = targetModel;
  persist();
  return getSnapshot();
}

function getSnapshot() {
  const runtime = getActiveRuntime();
  const activeProvider = state.activeProviderId ? validProvider(state.activeProviderId) : null;
  const activeModel = state.activeModel
    || (activeProvider?.models || []).find((m) => m.id === runtime?.model)?.id
    || runtime?.model
    || null;

  const configured = Object.keys(state.providers).filter((id) => {
    const entry = state.providers[id];
    const p = validProvider(id);
    return Boolean(entry?.apiKey || p?.isLocal || p?.category === 'Local');
  });

  return {
    activeProviderId: state.activeProviderId,
    activeModel,
    activeProviderName: activeProvider?.name || null,
    activeIsLocal: Boolean(activeProvider?.isLocal || activeProvider?.category === 'Local'),
    activeModelLabel:
      (activeProvider?.models || []).find((m) => m.id === activeModel)?.label
      || activeModel
      || null,
    isConfigured: Boolean(runtime) && Boolean(runtime.isLocal || runtime.apiKey),
    providers: getCatalog().map((p) => {
      const entry = state.providers[p.id] || {};
      const runtimeProvider = getProviderRuntime(p.id);
      return {
        ...p,
        hasKey: Boolean(runtimeProvider?.apiKey),
        maskedKey: maskKey(runtimeProvider?.apiKey),
        usesEnvKey: Boolean(p.envKey && process.env[p.envKey] && !entry.apiKey),
        model: entry.model || p.models?.[0]?.id || null,
        baseUrl: entry.baseUrl || p.baseUrl,
        isActive: state.activeProviderId === p.id,
      };
    }),
    localRuntimes: LOCAL_RUNTIMES,
    saved: Object.keys(state.providers),
    updated: new Date().toISOString(),
  };
}

/** Used by the legacy /api/agent/status + /api/agent/config endpoints. */
function setLegacyApiKey(apiKey) {
  if (apiKey && apiKey.trim()) {
    setProviderConfig({
      providerId: 'google',
      apiKey: apiKey.trim(),
      model: state.providers.google?.model || 'gemini-4-neon',
      activate: true,
    });
  } else {
    removeProviderConfig('google');
  }
  return getSnapshot();
}

module.exports = {
  CONFIG_PATH,
  resolveApiKey,
  resolveBaseUrl,
  resolveModel,
  getProviderRuntime,
  getActiveRuntime,
  hasUsableConfig,
  setProviderConfig,
  removeProviderConfig,
  activate,
  getSnapshot,
  setLegacyApiKey,
  maskKey,
};
