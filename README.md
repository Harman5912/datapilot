# DATAPILOT — Autonomous AI Business Intelligence Agent

> **"Turn Data Into Decisions."**
> Upload your data. Give it a goal. Let the agent discover what matters.

---

## Overview

**DATAPILOT** is an autonomous AI data analysis agent engineered for business leaders, managers, operations teams, and analysts. Rather than acting as a passive spreadsheet viewer or generic chatbot, DATAPILOT acts as an independent agent:

1. **Ingests & Profiles** spreadsheets (`.xlsx`, `.xls`, `.csv`) locally in the browser.
2. **Plans** a targeted analysis pathway (3–6 operations) based on a natural-language business objective.
3. **Executes** deterministic JavaScript data-processing tools locally (never generating arithmetic via LLMs).
4. **Interprets** calculated evidence into an authoritative executive report with KPIs, findings, and strategic recommendations.
5. **Verifies** its own claims against an audit registry of Evidence IDs (`EVID-001`, `EVID-002`, ...).
6. **Delivers** interactive visualizations, tabular exploration, and professional export options (PDF and multi-worksheet Excel).

---

## Visual & Brand Identity

- **Deep Obsidian Background:** `#0B0D10`
- **Elevated Charcoal Surfaces:** `#151920` / `#1C222B`
- **Champagne Gold Accents:** `#D6B36A`
- **Soft Ivory Typography:** `#F4F0E8`
- **Muted Metadata Text:** `#9299A5`
- **Subtle Emerald for Operations:** `#10B981`
- **Restrained Red for Anomaly Warnings:** `#EF4444`

---

## Autonomous Agent Execution Pipeline

```
  ┌────────────────┐     ┌────────────────┐     ┌────────────────┐
  │    STAGE A     │ ──> │    STAGE B     │ ──> │    STAGE C     │
  │ Data Inspection│     │ Agent Planning │     │ Tool Execution │
  └────────────────┘     └────────────────┘     └────────────────┘
                                                        │
  ┌────────────────┐     ┌────────────────┐             │
  │    STAGE F     │ <── │    STAGE E     │ <── ┌────────────────┐
  │ Report Delivery│     │Self-Verifictn  │     │    STAGE D     │
  │  & Visuals     │     │ & Audit Trail  │     │AI Interpretatn │
  └────────────────┘     └────────────────┘     └────────────────┘
```

- **Stage A (Data Inspection):** SheetJS workbook parsing, worksheet enumeration, header detection, column type inference (numeric, date, text, boolean, mixed), missingness, and duplicate profiling.
- **Stage B (Agent Planning):** Server-side endpoint (`POST /api/agent/plan`) using Gemini Flash to select 3–6 operations tailored to the objective.
- **Stage C (Tool Execution):** Local deterministic JavaScript toolbox executing verified calculations with sub-millisecond execution times and unique Evidence IDs.
- **Stage D (AI Interpretation):** Server-side synthesis (`POST /api/agent/synthesize`) translating evidence into an executive briefing, KPI cards, findings, and prioritized actions.
- **Stage E (Self-Verification):** Audit engine checking that 100% of numerical findings cite registered Evidence IDs, separating correlation from causation, and verifying sample validity.

---

## Validated JavaScript Tool Registry

| Tool | Capability | Output |
| :--- | :--- | :--- |
| `summarize_numeric` | Sum, mean, min, max, median, standard deviation | Statistical baseline & central tendencies |
| `group_by` | Categorical aggregation (count, sum, avg, min, max) | Ranked cohort breakdown & share % |
| `trend_over_time` | Temporal bucketing (day, week, month, quarter) | Period-over-period % change & peaks/troughs |
| `compare_groups` | Cross-cohort multi-metric matrix | Comparative group averages & sums |
| `detect_outliers` | Statistical IQR method (Q1, Q3, 1.5×IQR bounds) | Outlier count, threshold, and row details |
| `correlation` | Pearson $r$ coefficient with non-causal disclaimer | Linear association strength |
| `missingness` | Missing cell count & percentage per column | Data completeness audit |
| `distribution` | Numerical histogram frequency binning | Range distribution intervals |
| `duplicates` | Exact row duplication audit | Duplicate row counts and samples |
| `top_bottom` | Top $N$ and Bottom $N$ rank ordering | Segment leaders and laggards |

---

## Technical Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, Recharts.
- **Document Generation:** jsPDF, jspdf-autotable (PDF Report) & SheetJS `xlsx` (Excel workbook with 5 dedicated sheets).
- **Backend Runtime:** Node.js, Express on port 3001.
- **AI Integration:** Official `@google/genai` JavaScript SDK with `gemini-2.5-flash` model, plus a deterministic heuristic engine fallback.

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Connect AI Models (Optional)
Open the **AI Models** panel in the top-right corner of the canvas to paste an API key for any of **50 providers** (277 models, including the free-tiring Gemini 3.5 Flash / Flash-Lite line, OpenAI, Anthropic, DeepSeek, Qwen, Groq, OpenRouter and more). Toggle **Free** to see only zero-cost models, or switch to **Local Models** to connect Ollama.

Keys are stored on the local DATAPILOT server (`server/data/provider-config.json`) and never shipped to the browser. Environment variables such as `GEMINI_API_KEY`, `OPENAI_API_KEY`, or `ANTHROPIC_API_KEY` are also picked up automatically:
```bash
GEMINI_API_KEY=your_gemini_api_key_here
```

**Local models:** the Local tab auto-detects Ollama, launches `ollama serve` when it is installed but stopped, verifies every installed model, and lets you select one or download new ones. LM Studio, vLLM, llama.cpp, LocalAI and custom OpenAI-compatible endpoints are supported too.

### 3. Run Development Servers
```bash
npm run dev
```
- **Web App (Vite):** `http://localhost:3000`
- **Backend API (Express):** `http://localhost:3001`
