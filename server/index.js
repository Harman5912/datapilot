const express = require('express');
const cors = require('cors');
require('dotenv').config();

const {
  setApiKey,
  getApiKeyStatus,
  generatePlan,
  synthesizeReport,
  answerCopilotQuestion,
  generateSuggestedQuestions,
  generateBIArtifacts,
} = require('./geminiService');
const {
  getSnapshot,
  setProviderConfig,
  removeProviderConfig,
  activate: activateProvider,
} = require('./configStore');
const { testConnection } = require('./llmService');
const ollama = require('./ollamaService');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'DATAPILOT AI Agent Engine',
  });
});

// Agent & API Key Status
app.get('/api/agent/status', (req, res) => {
  try {
    const status = getApiKeyStatus();
    res.json({ success: true, ...status });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// Provider catalog, API keys and model selection
// ─────────────────────────────────────────────────────────────
app.get('/api/providers', (req, res) => {
  try {
    res.json({ success: true, ...getSnapshot() });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/providers/config', (req, res) => {
  try {
    const { providerId, apiKey, model, baseUrl, activate } = req.body || {};
    if (!providerId) {
      return res.status(400).json({ success: false, error: 'providerId is required.' });
    }
    const snapshot = setProviderConfig({ providerId, apiKey, model, baseUrl, activate });
    res.json({ success: true, ...snapshot });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
});

app.post('/api/providers/activate', (req, res) => {
  try {
    const { providerId, model } = req.body || {};
    if (!providerId) {
      return res.status(400).json({ success: false, error: 'providerId is required.' });
    }
    const snapshot = activateProvider(providerId, model);
    res.json({ success: true, ...snapshot });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
});

app.post('/api/providers/remove', (req, res) => {
  try {
    const { providerId } = req.body || {};
    if (!providerId) {
      return res.status(400).json({ success: false, error: 'providerId is required.' });
    }
    const snapshot = removeProviderConfig(providerId);
    res.json({ success: true, ...snapshot });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/providers/test', async (req, res) => {
  try {
    const result = await testConnection(req.body || {});
    res.status(result.success ? 200 : 200).json(result);
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// Local models (Ollama + any OpenAI-compatible local runtime)
// ─────────────────────────────────────────────────────────────
app.get('/api/ollama/status', async (req, res) => {
  try {
    const status = await ollama.getStatus();
    res.json({ success: true, ...status });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/ollama/start', async (req, res) => {
  try {
    const status = await ollama.start();
    res.json(status);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/ollama/pull', async (req, res) => {
  try {
    const result = await ollama.pullModel((req.body || {}).model);
    res.status(result.success ? 200 : 400).json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/ollama/pull/:id', (req, res) => {
  const job = ollama.getPullJob(req.params.id);
  if (!job) return res.status(404).json({ success: false, error: 'Download job not found.' });
  res.json({ success: true, job });
});

app.post('/api/local/models', async (req, res) => {
  try {
    const result = await ollama.listLocalModels(req.body || {});
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update API Key
app.post('/api/agent/config', (req, res) => {
  try {
    const { apiKey } = req.body;
    if (apiKey !== undefined) {
      setApiKey(apiKey);
    }
    const status = getApiKeyStatus();
    res.json({
      success: true,
      message: status.isConfigured ? 'Gemini API Key configured successfully.' : 'API Key cleared. Deterministic engine active.',
      ...status,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Stage B: Agent Planning Endpoint
app.post('/api/agent/plan', async (req, res) => {
  try {
    const { objective, schema, rowCount, columnCount, columns } = req.body;

    if (!objective || !columns || !Array.isArray(columns)) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters: objective, columns are required.',
      });
    }

    const plan = await generatePlan({
      objective,
      schema,
      rowCount: rowCount || 0,
      columnCount: columnCount || columns.length,
      columns,
    });

    res.json({
      success: true,
      plan,
    });
  } catch (err) {
    console.error('[Error /api/agent/plan]:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Failed to generate analysis plan.',
    });
  }
});

// Stage D: AI Interpretation & Synthesis Endpoint
app.post('/api/agent/synthesize', async (req, res) => {
  try {
    const { objective, plan, toolResults, evidenceList, dataQuality } = req.body;

    if (!objective || !plan || !evidenceList) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters: objective, plan, evidenceList are required.',
      });
    }

    const report = await synthesizeReport({
      objective,
      plan,
      toolResults,
      evidenceList,
      dataQuality: dataQuality || {},
    });

    res.json({
      success: true,
      report,
    });
  } catch (err) {
    console.error('[Error /api/agent/synthesize]:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Failed to synthesize report.',
    });
  }
});

// Interactive AI Copilot Q&A
app.post('/api/agent/qa', async (req, res) => {
  try {
    const { question, datasetProfile, report, recordsSample } = req.body;
    if (!question) {
      return res.status(400).json({ success: false, error: 'Question is required.' });
    }
    const answer = await answerCopilotQuestion({ question, datasetProfile, report, recordsSample });
    res.json({ success: true, ...answer });
  } catch (err) {
    console.error('[Error /api/agent/qa]:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Dynamic Suggested Questions Generator
app.post('/api/agent/suggest-questions', async (req, res) => {
  try {
    const { datasetProfile, report } = req.body;
    const questions = await generateSuggestedQuestions({ datasetProfile, report });
    res.json({ success: true, questions });
  } catch (err) {
    console.error('[Error /api/agent/suggest-questions]:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Power BI, SQL, and Excel Studio Artifacts
app.post('/api/agent/bi-artifacts', async (req, res) => {
  try {
    const { datasetProfile, report } = req.body;
    const artifacts = await generateBIArtifacts({ datasetProfile, report });
    res.json({ success: true, artifacts });
  } catch (err) {
    console.error('[Error /api/agent/bi-artifacts]:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`[DATAPILOT Engine] Server running on http://localhost:${PORT}`);
  console.log(`[DATAPILOT Engine] Gemini Status:`, getApiKeyStatus());
});

// Ensure event loop remains active across all Node.js runtimes
setInterval(() => {}, 60000);

