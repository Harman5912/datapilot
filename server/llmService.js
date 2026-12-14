const { GoogleGenAI } = require('@google/genai');
const {
  getActiveRuntime,
  getProviderRuntime,
  resolveApiKey,
  resolveBaseUrl,
  resolveModel,
} = require('./configStore');
const { getProvider } = require('./providers');

const REQUEST_TIMEOUT_MS = Number(process.env.LLM_TIMEOUT_MS || 120000);

function buildHeaders(runtime) {
  const headers = { 'Content-Type': 'application/json' };
  if (runtime.apiKey) {
    if (runtime.authHeader && runtime.authHeader.toLowerCase() !== 'authorization') {
      headers[runtime.authHeader] = `${runtime.authPrefix || ''}${runtime.apiKey}`;
    } else {
      headers.Authorization = `${runtime.authPrefix || 'Bearer '}${runtime.apiKey}`;
    }
  }
  return headers;
}

function friendlyNetworkError(err, runtime) {
  const message = err?.message || String(err);
  if (/ECONNREFUSED|fetch failed|ENOTFOUND|EAI_AGAIN|connect ETIMEDOUT|network/i.test(message)) {
    return new Error(
      `Could not reach ${runtime.name} at ${runtime.baseUrl || 'the configured endpoint'}. ` +
        'Check that the endpoint is running and the base URL is correct. ' +
        `(${message})`
    );
  }
  if (/aborted|timeout/i.test(message)) {
    return new Error(`${runtime.name} took too long to respond. The request timed out after ${Math.round(REQUEST_TIMEOUT_MS / 1000)}s.`);
  }
  return err;
}

function extractProviderError(bodyText, status) {
  let detail = '';
  try {
    const parsed = JSON.parse(bodyText);
    detail =
      parsed?.error?.message ||
      parsed?.error?.metadata?.raw ||
      parsed?.message ||
      parsed?.detail ||
      (typeof parsed?.error === 'string' ? parsed.error : '');
  } catch {
    detail = (bodyText || '').slice(0, 400);
  }
  return `${status ? `HTTP ${status}` : 'Request failed'}${detail ? `: ${detail}` : ''}`;
}

function contentToText(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === 'string' ? part : part?.text || ''))
      .join('');
  }
  return '';
}

async function postJson(url, headers, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  const text = await res.text();
  return { ok: res.ok, status: res.status, text };
}

async function callOpenAICompatible(runtime, { system, prompt, json, temperature, maxTokens }) {
  const baseUrl = (runtime.baseUrl || '').replace(/\/+$/, '');
  if (!baseUrl) throw new Error(`${runtime.name} has no base URL configured.`);
  const url = `${baseUrl}/chat/completions`;

  const messages = [];
  if (system) messages.push({ role: 'system', content: system });
  messages.push({ role: 'user', content: prompt });

  const buildBody = (jsonMode) => {
    const body = {
      model: runtime.model,
      messages,
      temperature: temperature !== undefined ? temperature : 0.2,
      stream: false,
    };
    if (maxTokens) body.max_tokens = maxTokens;
    if (jsonMode) body.response_format = { type: 'json_object' };
    return body;
  };

  const headers = buildHeaders(runtime);
  let result;
  try {
    result = await postJson(url, headers, buildBody(Boolean(json)));
  } catch (err) {
    throw friendlyNetworkError(err, runtime);
  }

  // Some OpenAI-compatible providers reject response_format. Retry once without it.
  if (!result.ok && json && (result.status === 400 || result.status === 422 || result.status === 404)) {
    try {
      result = await postJson(url, headers, buildBody(false));
    } catch (err) {
      throw friendlyNetworkError(err, runtime);
    }
  }

  if (!result.ok) {
    throw new Error(extractProviderError(result.text, result.status));
  }

  let parsed;
  try {
    parsed = JSON.parse(result.text);
  } catch {
    throw new Error(`${runtime.name} returned a non-JSON response.`);
  }
  const choice = parsed?.choices?.[0];
  const text = contentToText(choice?.message?.content);
  if (!text) {
    if (parsed?.error) throw new Error(extractProviderError(result.text));
    const finish = choice?.finish_reason;
    const used = parsed?.usage?.completion_tokens;
    const detail = [
      finish ? `finish: ${finish}` : null,
      used ? `${used} tokens generated` : null,
      choice?.message?.reasoning ? 'reasoning only' : null,
    ].filter(Boolean).join(', ');
    throw new Error(`${runtime.name} returned an empty response${detail ? ` (${detail})` : ''}.`);
  }
  return text;
}

async function callAnthropic(runtime, { system, prompt, json, temperature, maxTokens }) {
  const baseUrl = (runtime.baseUrl || 'https://api.anthropic.com/v1').replace(/\/+$/, '');
  const url = `${baseUrl}/messages`;
  const headers = {
    'Content-Type': 'application/json',
    'x-api-key': runtime.apiKey,
    'anthropic-version': '2023-06-01',
  };
  const systemPrompt = json
    ? `${system || ''}\nReturn ONLY a single valid JSON object. No markdown fences, no commentary.`.trim()
    : system;

  const body = {
    model: runtime.model,
    max_tokens: maxTokens || 8192,
    temperature: temperature !== undefined ? temperature : 0.2,
    messages: [{ role: 'user', content: prompt }],
  };
  if (systemPrompt) body.system = systemPrompt;

  let result;
  try {
    result = await postJson(url, headers, body);
  } catch (err) {
    throw friendlyNetworkError(err, runtime);
  }
  if (!result.ok) throw new Error(extractProviderError(result.text, result.status));

  let parsed;
  try {
    parsed = JSON.parse(result.text);
  } catch {
    throw new Error('Anthropic returned a non-JSON response.');
  }
  const text = contentToText(parsed?.content);
  if (!text) throw new Error('Anthropic returned an empty response.');
  return text;
}

let googleClients = new Map();

function getGoogleClient(apiKey) {
  if (!apiKey) throw new Error('Gemini API key is missing.');
  if (!googleClients.has(apiKey)) {
    googleClients.set(apiKey, new GoogleGenAI({ apiKey }));
  }
  return googleClients.get(apiKey);
}

async function callGoogle(runtime, { system, prompt, json, temperature, maxTokens }) {
  const client = getGoogleClient(runtime.apiKey);
  const config = {
    temperature: temperature !== undefined ? temperature : 0.2,
  };
  if (json) config.responseMimeType = 'application/json';
  if (system) config.systemInstruction = system;
  if (maxTokens) config.maxOutputTokens = maxTokens;

  try {
    const response = await client.models.generateContent({
      model: runtime.model,
      contents: prompt,
      config,
    });
    const text = response?.text || contentToText(response?.candidates?.[0]?.content?.parts);
    if (!text) throw new Error('Gemini returned an empty response.');
    return text;
  } catch (err) {
    throw friendlyNetworkError(err, runtime);
  }
}

/**
 * Single entry point used by the agent pipeline for every AI call.
 * Routes to Google, Anthropic, or any OpenAI-compatible endpoint
 * (which covers every other provider and local runtimes such as Ollama).
 */
async function chatComplete(options) {
  const runtime = options.runtime || getActiveRuntime();
  if (!runtime || !runtime.model) {
    const err = new Error('No AI provider is configured. Add an API key or select a local model.');
    err.code = 'NO_PROVIDER_CONFIGURED';
    throw err;
  }
  if (runtime.requiresKey && !runtime.apiKey) {
    const err = new Error(`No API key saved for ${runtime.name}.`);
    err.code = 'NO_PROVIDER_CONFIGURED';
    throw err;
  }

  if (runtime.kind === 'google') return callGoogle(runtime, options);
  if (runtime.kind === 'anthropic') return callAnthropic(runtime, options);
  return callOpenAICompatible(runtime, options);
}

/** Resolve a runtime from live config plus optional unsaved form values. */
function buildTestRuntime({ providerId, apiKey, model, baseUrl }) {
  const provider = getProvider(providerId);
  if (!provider) {
    const err = new Error(`Unknown provider "${providerId}".`);
    err.status = 400;
    throw err;
  }
  const saved = getProviderRuntime(providerId) || {};
  return {
    ...saved,
    id: provider.id,
    name: provider.name,
    kind: provider.kind,
    apiKey: apiKey !== undefined && apiKey !== '' ? apiKey.trim() : resolveApiKey(providerId),
    model: model || resolveModel(providerId) || provider.models?.[0]?.id,
    baseUrl: (baseUrl || resolveBaseUrl(providerId) || '').replace(/\/+$/, ''),
    authHeader: provider.authHeader || 'Authorization',
    authPrefix: provider.authPrefix !== undefined ? provider.authPrefix : 'Bearer ',
    requiresKey: provider.usesKey !== false,
    isLocal: Boolean(provider.isLocal) || provider.category === 'Local',
  };
}

/** Lightweight round-trip that proves the key, base URL and model all work. */
async function testConnection(input) {
  const runtime = buildTestRuntime(input || {});
  if (!runtime.model) {
    return { success: false, error: 'Select a model before testing the connection.' };
  }
  if (runtime.requiresKey && !runtime.apiKey) {
    return { success: false, error: `Enter an API key for ${runtime.name}.` };
  }

  const started = Date.now();
  try {
    const reply = await chatComplete({
      runtime,
      system: 'You are a connection test. Be terse.',
      prompt: 'Reply with the single word: OK',
      json: false,
      temperature: 0,
      // Reasoning models can spend the whole budget on hidden thinking,
      // so leave enough room for an actual reply.
      maxTokens: 512,
    });
    return {
      success: true,
      latencyMs: Date.now() - started,
      model: runtime.model,
      provider: runtime.name,
      providerId: runtime.id,
      reply: (reply || '').trim().slice(0, 80),
    };
  } catch (err) {
    return {
      success: false,
      latencyMs: Date.now() - started,
      provider: runtime.name,
      providerId: runtime.id,
      model: runtime.model,
      error: err.message,
    };
  }
}

module.exports = {
  chatComplete,
  testConnection,
  buildTestRuntime,
};
