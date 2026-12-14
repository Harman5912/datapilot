const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { resolveBaseUrl } = require('./configStore');

const DEFAULT_HOST = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';
const INSTALL_URL = 'https://ollama.com/download';
const pullJobs = new Map();
let lastStartLog = null;

function normalizeRoot(baseUrl) {
  let url = (baseUrl || DEFAULT_HOST).trim();
  if (!/^https?:\/\//i.test(url)) url = `http://${url}`;
  return url.replace(/\/+$/, '').replace(/\/v1$/i, '');
}

function getConfiguredRoot() {
  try {
    // Prefer an explicitly saved local endpoint, else the env/default host.
    const saved = resolveBaseUrl('ollama');
    return normalizeRoot(saved || DEFAULT_HOST);
  } catch {
    return normalizeRoot(DEFAULT_HOST);
  }
}

async function fetchJson(url, options = {}, timeoutMs = 2500) {
  const res = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(timeoutMs),
    headers: { Accept: 'application/json', ...(options.headers || {}) },
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    const err = new Error(
      data?.error || `HTTP ${res.status} from ${url}`
    );
    err.status = res.status;
    throw err;
  }
  return data;
}

function mapModel(model) {
  const details = model.details || {};
  return {
    id: model.model || model.name,
    name: model.name || model.model,
    label: (model.name || model.model || '').replace(/:latest$/, ''),
    sizeBytes: model.size || 0,
    sizeLabel: formatBytes(model.size || 0),
    parameterSize: details.parameter_size || null,
    quantization: details.quantization_level || null,
    family: details.family || null,
    modifiedAt: model.modified_at || null,
    available: true,
  };
}

function formatBytes(bytes) {
  if (!bytes) return '—';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let idx = 0;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx += 1;
  }
  return `${value.toFixed(value >= 10 || idx === 0 ? 0 : 1)} ${units[idx]}`;
}

async function getStatus() {
  const root = getConfiguredRoot();
  const base = {
    host: root,
    installUrl: INSTALL_URL,
    platform: process.platform,
    lastStartLog,
  };

  try {
    const versionData = await fetchJson(`${root}/api/version`, {}, 2000);
    let models = [];
    let tagsError = null;
    try {
      const tags = await fetchJson(`${root}/api/tags`, {}, 4000);
      models = (tags?.models || []).map(mapModel).sort((a, b) => a.label.localeCompare(b.label));
    } catch (err) {
      tagsError = err.message;
    }

    return {
      ...base,
      running: true,
      version: versionData?.version || null,
      models,
      installedCount: models.length,
      totalSizeBytes: models.reduce((sum, m) => sum + (m.sizeBytes || 0), 0),
      error: tagsError ? `Ollama is running but the model list could not be read: ${tagsError}` : null,
    };
  } catch (err) {
    return {
      ...base,
      running: false,
      version: null,
      models: [],
      installedCount: 0,
      totalSizeBytes: 0,
      error:
        err?.name === 'TimeoutError'
          ? 'Ollama did not respond in time.'
          : null,
    };
  }
}

function ollamaCandidates() {
  const candidates = [];
  if (process.env.OLLAMA_PATH) candidates.push(process.env.OLLAMA_PATH);
  candidates.push(process.platform === 'win32' ? 'ollama.exe' : 'ollama');

  if (process.platform === 'win32') {
    const localAppData = process.env.LOCALAPPDATA;
    if (localAppData) candidates.push(path.join(localAppData, 'Programs', 'Ollama', 'ollama.exe'));
    if (process.env.ProgramFiles) candidates.push(path.join(process.env.ProgramFiles, 'Ollama', 'ollama.exe'));
  } else if (process.platform === 'darwin') {
    candidates.push('/Applications/Ollama.app/Contents/Resources/ollama');
    candidates.push('/usr/local/bin/ollama');
    candidates.push('/opt/homebrew/bin/ollama');
  } else {
    candidates.push('/usr/local/bin/ollama');
    candidates.push('/usr/bin/ollama');
    candidates.push(path.join(os.homedir(), '.local', 'bin', 'ollama'));
  }
  return [...new Set(candidates.filter(Boolean))];
}

function existingCandidate() {
  for (const candidate of ollamaCandidates()) {
    if (candidate.includes(path.sep) || candidate.includes('/')) {
      try {
        if (fs.existsSync(candidate)) return candidate;
      } catch {
        /* ignore */
      }
    } else {
      return candidate; // bare command name resolved through PATH
    }
  }
  return null;
}

function spawnServe(command) {
  return new Promise((resolve) => {
    let settled = false;
    let child;
    try {
      child = spawn(command, ['serve'], {
        detached: true,
        stdio: 'ignore',
        windowsHide: true,
        env: { ...process.env },
      });
    } catch (err) {
      return resolve({ ok: false, error: err.message });
    }

    child.on('error', (err) => {
      if (!settled) {
        settled = true;
        resolve({ ok: false, error: err.message });
      }
    });

    child.on('spawn', () => {
      if (!settled) {
        settled = true;
        try {
          child.unref();
        } catch {
          /* ignore */
        }
        resolve({ ok: true, pid: child.pid, command });
      }
    });

    setTimeout(() => {
      if (!settled) {
        settled = true;
        try {
          child.unref();
        } catch {
          /* ignore */
        }
        resolve({ ok: true, pid: child.pid, command });
      }
    }, 1500);
  });
}

/**
 * Detects Ollama, launches `ollama serve` when it is installed but stopped,
 * and waits until the API answers. Never throws — always returns a status.
 */
async function start() {
  const before = await getStatus();
  if (before.running) {
    return { ...before, success: true, alreadyRunning: true, started: false };
  }

  const command = existingCandidate();
  if (!command) {
    return {
      ...before,
      success: false,
      started: false,
      error: 'Ollama is not installed on this machine.',
      installUrl: INSTALL_URL,
    };
  }
  if (command.includes(path.sep) || command.includes('/')) {
    try {
      if (!fs.existsSync(command)) {
        return { ...before, success: false, error: `Ollama executable not found at ${command}`, installUrl: INSTALL_URL };
      }
    } catch {
      /* ignore */
    }
  }

  const spawned = await spawnServe(command);
  if (!spawned.ok) {
    lastStartLog = `Failed to launch ${command}: ${spawned.error}`;
    return {
      ...before,
      success: false,
      started: false,
      error: `Could not start Ollama (${spawned.error}). Install it from ${INSTALL_URL} or start it manually.`,
      installUrl: INSTALL_URL,
    };
  }

  lastStartLog = `Launched ${command} (pid ${spawned.pid}). Waiting for the API…`;

  for (let attempt = 0; attempt < 40; attempt += 1) {
    await new Promise((r) => setTimeout(r, 750));
    const status = await getStatus();
    if (status.running) {
      lastStartLog = `Ollama is running (${status.version || 'unknown version'}).`;
      return {
        ...status,
        success: true,
        started: true,
        alreadyRunning: false,
        command,
        waitMs: (attempt + 1) * 750,
      };
    }
  }

  lastStartLog = 'Ollama was launched but the API did not become ready within 30 seconds.';
  return {
    ...before,
    success: false,
    started: false,
    error:
      'Ollama was launched but did not become ready within 30 seconds. Start it manually with `ollama serve` and try again.',
    installUrl: INSTALL_URL,
    command,
  };
}

function newJobId() {
  return `pull_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Pulls a model from the Ollama library with live progress tracking.
 * Progress is polled by the UI through getPullJob().
 */
async function pullModel(modelName) {
  const name = String(modelName || '').trim();
  if (!name) return { success: false, error: 'Enter a model name to download (e.g. llama3.2).' };
  if (!/^[a-zA-Z0-9._:\/-]+$/.test(name)) {
    return { success: false, error: 'Model names may only contain letters, numbers, dot, dash, slash and colon.' };
  }

  const status = await getStatus();
  if (!status.running) {
    return { success: false, error: 'Ollama is not running. Start it first.', status };
  }

  const root = getConfiguredRoot();
  const id = newJobId();
  const job = {
    id,
    model: name,
    status: 'starting',
    completed: 0,
    total: 0,
    percent: 0,
    startedAt: new Date().toISOString(),
    finishedAt: null,
    error: null,
  };
  pullJobs.set(id, job);

  (async () => {
    try {
      const res = await fetch(`${root}/api/pull`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: name, stream: true }),
      });
      if (!res.ok || !res.body) {
        const text = await res.text().catch(() => '');
        throw new Error(text || `HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const evt = JSON.parse(line);
            if (evt.error) throw new Error(evt.error);
            if (evt.status) job.status = evt.status;
            if (typeof evt.completed === 'number') job.completed = evt.completed;
            if (typeof evt.total === 'number') job.total = evt.total;
            if (job.total > 0) job.percent = Math.min(100, Math.round((job.completed / job.total) * 100));
          } catch (lineErr) {
            if (/error/i.test(String(lineErr.message))) throw lineErr;
          }
        }
      }

      job.percent = 100;
      job.status = 'success';
      job.finishedAt = new Date().toISOString();
    } catch (err) {
      job.status = 'error';
      job.error = err.message || 'Download failed.';
      job.finishedAt = new Date().toISOString();
    } finally {
      setTimeout(() => pullJobs.delete(id), 10 * 60 * 1000).unref?.();
    }
  })();

  return { success: true, job };
}

function getPullJob(id) {
  return pullJobs.get(id) || null;
}

/**
 * Lists models from any local OpenAI-compatible runtime (Ollama, LM Studio,
 * vLLM, llama.cpp, LocalAI, Jan…). Ollama is resolved via its native API first.
 */
async function listLocalModels({ baseUrl, apiKey, runtimeId } = {}) {
  const raw = (baseUrl || DEFAULT_HOST).trim();
  const root = normalizeRoot(raw);
  const candidates = [`${root}/v1/models`, `${root}/models`];
  if (!/\/v1$/i.test(raw.replace(/\/+$/, ''))) candidates.unshift(`${raw.replace(/\/+$/, '')}/models`);

  let lastError = null;
  for (const url of [...new Set(candidates)]) {
    try {
      const headers = {};
      if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
      const data = await fetchJson(url, { headers }, 4000);
      const list = Array.isArray(data?.data) ? data.data : Array.isArray(data?.models) ? data.models : [];
      if (list.length === 0 && data === null) continue;
      return {
        success: true,
        host: root,
        models: list
          .map((m) => ({
            id: m.id || m.name || m.model,
            label: (m.id || m.name || m.model || '').replace(/:latest$/, ''),
            sizeBytes: m.size || 0,
            sizeLabel: m.size ? formatBytes(m.size) : null,
            available: true,
            ownedBy: m.owned_by || null,
          }))
          .filter((m) => m.id),
      };
    } catch (err) {
      lastError = err;
    }
  }

  if (runtimeId === 'ollama' || /11434/.test(root)) {
    const status = await getStatus();
    if (status.running) {
      return { success: true, host: root, version: status.version, models: status.models };
    }
  }
  return {
    success: false,
    host: root,
    models: [],
    error: lastError?.message || `No response from ${root}. Is the local runtime running?`,
  };
}

module.exports = {
  getStatus,
  start,
  pullModel,
  getPullJob,
  listLocalModels,
  formatBytes,
};
