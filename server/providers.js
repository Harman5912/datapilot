const catalog = require('../shared/providers.json');

/**
 * Server-side view of the shared provider catalog.
 * The JSON file is also imported directly by the browser, so both sides
 * always agree on providers, base URLs and model lineups.
 */
const PROVIDERS = catalog.providers.map((p) => ({
  ...p,
  authHeader: p.authHeader || 'Authorization',
  authPrefix: p.authPrefix !== undefined ? p.authPrefix : 'Bearer ',
  usesKey: p.id !== 'litellm' ? true : false,
  models: (p.models || []).map((m) => ({ ...m })),
}));

const PROVIDER_MAP = new Map(PROVIDERS.map((p) => [p.id, p]));

/** Local OpenAI-compatible runtimes that can be pointed at from the UI. */
const LOCAL_RUNTIMES = [
  {
    id: 'ollama',
    name: 'Ollama',
    baseUrl: 'http://127.0.0.1:11434',
    kind: 'ollama',
    docsUrl: 'https://ollama.com/download',
    supportsStart: true,
  },
  {
    id: 'lmstudio',
    name: 'LM Studio',
    baseUrl: 'http://127.0.0.1:1234/v1',
    kind: 'openai',
    docsUrl: 'https://lmstudio.ai',
    supportsStart: false,
  },
  {
    id: 'vllm',
    name: 'vLLM',
    baseUrl: 'http://127.0.0.1:8000/v1',
    kind: 'openai',
    docsUrl: 'https://docs.vllm.ai',
    supportsStart: false,
  },
  {
    id: 'llamacpp',
    name: 'llama.cpp server',
    baseUrl: 'http://127.0.0.1:8080/v1',
    kind: 'openai',
    docsUrl: 'https://github.com/ggml-org/llama.cpp',
    supportsStart: false,
  },
  {
    id: 'localai',
    name: 'LocalAI',
    baseUrl: 'http://127.0.0.1:8081/v1',
    kind: 'openai',
    docsUrl: 'https://localai.io',
    supportsStart: false,
  },
  {
    id: 'jan',
    name: 'Jan',
    baseUrl: 'http://127.0.0.1:1337/v1',
    kind: 'openai',
    docsUrl: 'https://jan.ai',
    supportsStart: false,
  },
  {
    id: 'mlx',
    name: 'MLX / custom',
    baseUrl: 'http://127.0.0.1:8080/v1',
    kind: 'openai',
    docsUrl: 'https://github.com/ml-explore/mlx-lm',
    supportsStart: false,
  },
];

function getProvider(id) {
  if (PROVIDER_MAP.has(id)) return PROVIDER_MAP.get(id);
  const local = LOCAL_RUNTIMES.find((r) => r.id === id);
  if (local) {
    return {
      id: local.id,
      name: local.name,
      kind: local.kind === 'ollama' ? 'openai' : 'openai',
      category: 'Local',
      baseUrl: local.baseUrl,
      docsUrl: local.docsUrl,
      keyUrl: local.docsUrl,
      envKey: null,
      keyHint: 'No key required',
      authHeader: 'Authorization',
      authPrefix: 'Bearer ',
      isLocal: true,
      usesKey: false,
      models: [],
    };
  }
  return null;
}

function getCatalog() {
  return PROVIDERS.map((p) => ({
    id: p.id,
    name: p.name,
    kind: p.kind,
    category: p.category,
    baseUrl: p.baseUrl,
    docsUrl: p.docsUrl,
    keyUrl: p.keyUrl,
    envKey: p.envKey,
    keyHint: p.keyHint,
    notes: p.notes || null,
    isLocal: false,
    usesKey: p.usesKey !== false,
    models: p.models,
  }));
}

module.exports = {
  PROVIDERS,
  LOCAL_RUNTIMES,
  getProvider,
  getCatalog,
};
