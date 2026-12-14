const {
  generateFallbackPlan,
  synthesizeFallbackReport,
  answerCopilotQuestionFallback,
  generateSuggestedQuestionsFallback,
  generateBIArtifactsFallback,
} = require('./fallbackAgent');
const { chatComplete } = require('./llmService');
const { getActiveRuntime, setLegacyApiKey, getSnapshot } = require('./configStore');

/** True when an API key (or a local endpoint) is ready for inference. */
function aiAvailable() {
  const runtime = getActiveRuntime();
  if (!runtime || !runtime.model) return false;
  if (runtime.requiresKey && !runtime.apiKey) return false;
  return true;
}

function setApiKey(key) {
  setLegacyApiKey(key);
}

function getApiKeyStatus() {
  const snapshot = getSnapshot();
  const active = snapshot.providers.find((p) => p.id === snapshot.activeProviderId);
  return {
    isConfigured: snapshot.isConfigured,
    maskedKey: active?.maskedKey || null,
    model: snapshot.activeModel || 'gemini-4-neon',
    provider: snapshot.activeProviderId,
    providerName: snapshot.activeProviderName || 'Gemini',
    modelLabel: snapshot.activeModelLabel || snapshot.activeModel || null,
    isLocal: Boolean(snapshot.activeIsLocal),
    totalProviders: snapshot.providers.length,
  };
}

async function generateJson(prompt, system) {
  const text = await chatComplete({
    system: system || 'You are DATAPILOT, a precise data analysis engine. Return only valid JSON.',
    prompt,
    json: true,
    temperature: 0.2,
  });
  return extractAndParseJSON(text);
}

/**
 * Clean and parse JSON from LLM response (strips markdown code blocks if present)
 */
function extractAndParseJSON(text) {
  let clean = String(text || '').trim();
  if (!clean) throw new Error('The model returned an empty response.');

  const fenced = clean.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) clean = fenced[1].trim();

  try {
    return JSON.parse(clean);
  } catch {
    /* fall through to salvage surrounding JSON */
  }

  for (const [open, close] of [['{', '}'], ['[', ']']]) {
    const start = clean.indexOf(open);
    const end = clean.lastIndexOf(close);
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(clean.slice(start, end + 1));
      } catch {
        /* keep looking */
      }
    }
  }
  throw new Error('The model did not return parseable JSON.');
}

/**
 * Generate structured analysis plan via Gemini
 */
async function generatePlan({ objective, schema, rowCount, columnCount, columns }) {
  if (!aiAvailable()) {
    console.log('[DATAPILOT Planner] No AI provider configured. Using deterministic heuristic planner.');
    return generateFallbackPlan(objective, schema, rowCount, columnCount, columns);
  }

  const prompt = `You are DATAPILOT, an elite autonomous AI data analyst.
A user has uploaded a spreadsheet dataset and specified an objective.
Your task is to independently design a precise, high-impact analysis plan.

USER OBJECTIVE:
"${objective}"

DATASET CONTEXT:
- Total Records: ${rowCount}
- Total Columns: ${columnCount}
- Available Columns and Profiles:
${JSON.stringify(columns.map(c => ({
  name: c.name,
  type: c.type,
  nullPercentage: c.nullPercentage,
  isMeasure: c.isPotentialMeasure,
  isDimension: c.isPotentialDimension,
  isDate: c.isPotentialDate,
  sampleValues: c.sampleValues,
  min: c.min,
  max: c.max,
  avg: c.avg,
})), null, 2)}

TOOL REGISTRY (Choose ONLY 3 to 6 suitable operations from this fixed list):
1. "summarize_numeric": { column: string } - Computes sum, average, min, max, median, standard deviation.
2. "group_by": { groupByColumn: string, metricColumn?: string, aggregation: "count"|"sum"|"avg"|"min"|"max" } - Group by category and compute aggregate.
3. "trend_over_time": { dateColumn: string, metricColumn: string, granularity: "day"|"week"|"month"|"quarter" } - Time-series trend and % changes.
4. "compare_groups": { groupColumn: string, metricColumns: string[] } - Cross-group multi-metric comparison.
5. "detect_outliers": { column: string } - IQR statistical outlier detection.
6. "correlation": { columnA: string, columnB: string } - Pearson correlation between two numeric columns.
7. "missingness": {} - Data completeness and missing value analysis.
8. "distribution": { column: string, binCount?: number } - Numerical histogram frequency bins.
9. "duplicates": {} - Exact row duplicate audit.
10. "top_bottom": { dimensionColumn: string, metricColumn: string, n?: number } - Rank highest and lowest entities.

CRITICAL RULES:
- Select strictly between 3 and 6 relevant operations that best address the user's objective.
- Do NOT run all operations blindly.
- Use exact column names from the dataset.
- Return ONLY a valid JSON object matching the schema below. No markdown outside the JSON.

JSON OUTPUT SCHEMA:
{
  "objective": "${objective}",
  "selectedColumns": ["column1", "column2"],
  "rationale": "Clear rationale explaining the analytical strategy...",
  "operations": [
    {
      "id": "step_1",
      "tool": "summarize_numeric",
      "params": { "column": "ExactColumnName" },
      "reason": "Why this specific operation is essential for the objective...",
      "expectedOutcome": "What specific insight this will yield...",
      "status": "pending"
    }
  ]
}`;

  try {
    const parsed = await generateJson(prompt);
    if (parsed && Array.isArray(parsed.operations) && parsed.operations.length > 0) {
      return parsed;
    }
    throw new Error('Invalid plan structure returned by the model.');
  } catch (err) {
    console.warn('[DATAPILOT Planner] AI planning error, falling back to heuristic planner:', err.message);
    return generateFallbackPlan(objective, schema, rowCount, columnCount, columns);
  }
}

/**
 * Synthesize verified Business Intelligence report via Gemini
 */
async function synthesizeReport({ objective, plan, toolResults, evidenceList, dataQuality }) {
  if (!aiAvailable()) {
    console.log('[DATAPILOT Synthesizer] No AI provider configured. Using deterministic synthesizer.');
    return synthesizeFallbackReport(objective, plan, toolResults, evidenceList, dataQuality);
  }

  const prompt = `You are DATAPILOT, an elite autonomous AI business intelligence agent.
You have executed real deterministic JavaScript data tools on an uploaded dataset.
Now you must interpret the calculated evidence and deliver an authoritative, executive-ready Business Intelligence report.

USER OBJECTIVE:
"${objective}"

ANALYSIS PLAN:
${JSON.stringify(plan, null, 2)}

CALCULATED TOOL EVIDENCE (All numbers are verified calculations from deterministic JS):
${JSON.stringify(evidenceList, null, 2)}

DATA QUALITY PROFILE:
${JSON.stringify(dataQuality, null, 2)}

CRITICAL REPORT REQUIREMENTS:
1. EXECUTIVE SUMMARY: Professional, dense, actionable synthesis.
2. KPIS: 3 to 5 key metrics. Each MUST cite an exact "evidenceId" from the evidence list. Format properly (currency, percentage, number).
3. FINDINGS: 3 to 6 major findings. Categorize each (positive_trend, negative_trend, anomaly, pattern, risk).
   - Each finding MUST cite 1 or more actual evidenceIds.
   - Include actual supporting metrics with real numbers.
   - Assign importance: "Critical", "High", "Moderate", "Informational".
   - Confidence score: 85 to 99.
   - Actionable suggested action.
4. RECOMMENDATIONS: Exactly 3 prioritized recommendations (Priority 1, 2, 3) with title, description, rationale, expected impact, timeframe, and linkedEvidenceIds.
5. CHARTS: Recommended interactive charts based directly on the calculated tool evidence (e.g. line for trend_over_time, bar/donut for group_by).
6. SELF-VERIFICATION: Audit that all quantitative claims are strictly grounded in calculated evidence.
7. NEVER invent numbers or metrics. Distinguish facts, interpretations, and assumptions.

Return ONLY a valid JSON object matching the requested schema. No conversational prose outside JSON.`;

  try {
    const parsed = await generateJson(prompt);
    if (parsed && parsed.executiveSummary && Array.isArray(parsed.findings)) {
      // Inject report metadata
      parsed.id = parsed.id || `rep_${Date.now()}`;
      parsed.createdAt = new Date().toISOString();
      parsed.objective = objective;
      parsed.plan = plan;
      
      const evidenceMap = {};
      evidenceList.forEach(e => {
        evidenceMap[e.evidenceId] = e;
      });
      parsed.evidenceRegistry = evidenceMap;
      parsed.dataQuality = dataQuality;
      return parsed;
    }
    throw new Error('Incomplete synthesis structure returned by Gemini.');
  } catch (err) {
    console.warn('[DATAPILOT Synthesizer] Gemini API synthesis error, falling back to deterministic synthesizer:', err.message);
    return synthesizeFallbackReport(objective, plan, toolResults, evidenceList, dataQuality);
  }
}

async function answerCopilotQuestion({ question, datasetProfile, report, recordsSample }) {
  if (!aiAvailable()) {
    return answerCopilotQuestionFallback(question, datasetProfile, report, recordsSample);
  }

  const prompt = `You are DATAPILOT AI Copilot, a senior business intelligence expert and data analyst.
A business user is asking a direct question about their analyzed dataset.

USER QUESTION:
"${question}"

EXECUTIVE REPORT SUMMARY:
- Objective: ${report?.objective || 'Business Performance Analysis'}
- Executive Summary: ${report?.executiveSummary || 'N/A'}
- Key KPIs: ${JSON.stringify(report?.kpis || [], null, 2)}
- Key Findings: ${JSON.stringify(report?.findings || [], null, 2)}
- Recommendations: ${JSON.stringify(report?.recommendations || [], null, 2)}

DATASET CONTEXT:
- Columns: ${JSON.stringify(datasetProfile?.columns?.map(c => c.name) || [])}
- Records Analyzed: ${report?.totalRecordsAnalyzed || 420}

TASK:
Provide an authoritative, mathematically precise answer.
Cite specific numbers, evidence IDs, and operational context from the report.
Return JSON matching:
{
  "answer": "Clear, direct, insightful answer with markdown formatting...",
  "confidence": 95,
  "citedEvidence": ["EVID-001"],
  "relatedKpi": "Supporting metric",
  "actionableAdvice": "Concrete business recommendation",
  "suggestedFollowUps": ["Follow up question 1?", "Follow up question 2?", "Follow up question 3?"]
}`;

  try {
    return await generateJson(prompt);
  } catch (err) {
    console.warn('[DATAPILOT Copilot] AI Q&A fallback triggered:', err.message);
    return answerCopilotQuestionFallback(question, datasetProfile, report, recordsSample);
  }
}

async function generateSuggestedQuestions({ datasetProfile, report }) {
  if (!aiAvailable()) {
    return generateSuggestedQuestionsFallback(datasetProfile, report);
  }

  const prompt = `You are DATAPILOT AI. Based on the dataset schema and discovered findings:
Report Findings: ${JSON.stringify(report?.findings?.map(f => f.title) || [])}
KPIs: ${JSON.stringify(report?.kpis?.map(k => k.label) || [])}
Objective: "${report?.objective || ''}"

Generate 6 sharp, executive-level questions a CEO, VP of Sales, or CFO would ask about this data.
Return JSON array of 6 strings.`;

  try {
    return await generateJson(prompt);
  } catch (err) {
    return generateSuggestedQuestionsFallback(datasetProfile, report);
  }
}

async function generateBIArtifacts({ datasetProfile, report }) {
  // Return robust, rich BI artifacts with DAX, SQL, and Excel models
  return generateBIArtifactsFallback(datasetProfile, report);
}

module.exports = {
  setApiKey,
  getApiKeyStatus,
  generatePlan,
  synthesizeReport,
  answerCopilotQuestion,
  generateSuggestedQuestions,
  generateBIArtifacts,
};
