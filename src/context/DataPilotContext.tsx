import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import { ParsedWorkbook } from '../types/dataset';
import { BIReport } from '../types/report';
import { AgentExecutionState, PlannedToolStep } from '../types/agent';
import { parseSpreadsheetFile } from '../services/fileParser';
import { buildDemoWorkbook } from '../services/demoData';
import { AutonomousAgentRunner } from '../services/agentRunner';
import { exportReportToPdf } from '../services/exportPdf';
import { exportReportToExcel } from '../services/exportExcel';
import { getAnalysisHistory, saveReportToHistory, deleteReportFromHistory, clearAllHistory } from '../services/storage';

export interface DataPilotContextValue {
  workbook: ParsedWorkbook | null;
  activeReport: BIReport | null;
  history: BIReport[];
  agentState: AgentExecutionState;
  isApiKeyConfigured: boolean;
  customObjective: string;
  isAgentActive: boolean;
  setWorkbook: (wb: ParsedWorkbook | null) => void;
  setActiveReport: (r: BIReport | null) => void;
  setCustomObjective: (s: string) => void;
  handleFileUpload: (file: File) => Promise<void>;
  handleLoadDemo: () => void;
  handleSelectSheet: (name: string) => void;
  handleRunAnalysis: (objective: string) => Promise<void>;
  handleCancelAnalysis: () => void;
  handleExportPdf: () => void;
  handleExportExcel: () => void;
  handleDeleteReport: (id: string) => void;
  handleClearHistory: () => void;
  handleSelectFromHistory: (rep: BIReport) => void;
}

const DataPilotContext = createContext<DataPilotContextValue | null>(null);

export const useDataPilot = () => {
  const ctx = useContext(DataPilotContext);
  if (!ctx) throw new Error('useDataPilot must be used within DataPilotProvider');
  return ctx;
};

const DEFAULT_AGENT_STATE: AgentExecutionState = {
  stage: 'idle',
  stageLabel: 'Ready for Objective',
  progressPercent: 0,
  currentTask: 'Awaiting instruction...',
  elapsedSeconds: 0,
  completedOperations: 0,
  runningOperations: 0,
  failedOperations: 0,
  totalOperations: 0,
  logs: [],
  plan: null,
  results: {},
  isAborted: false,
};

export const DataPilotProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [workbook, setWorkbook] = useState<ParsedWorkbook | null>(null);
  const [activeReport, setActiveReport] = useState<BIReport | null>(null);
  const [history, setHistory] = useState<BIReport[]>([]);
  const [isApiKeyConfigured, setIsApiKeyConfigured] = useState(false);
  const [customObjective, setCustomObjective] = useState('');
  const [agentState, setAgentState] = useState<AgentExecutionState>(DEFAULT_AGENT_STATE);

  const runnerRef = useRef<AutonomousAgentRunner | null>(null);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    const saved = getAnalysisHistory();
    setHistory(saved);
    if (saved.length > 0) setActiveReport(saved[0]);
    fetch('/api/agent/status')
      .then(r => r.json())
      .then(d => { if (d.success) setIsApiKeyConfigured(d.isConfigured); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const isRunning = !['idle','completed','failed','cancelled'].includes(agentState.stage);
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setAgentState(prev => ({ ...prev, elapsedSeconds: prev.elapsedSeconds + 1 }));
      }, 1000);
    } else {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [agentState.stage]);

  const isAgentActive = !['idle','completed','failed','cancelled'].includes(agentState.stage);

  const handleFileUpload = useCallback(async (file: File) => {
    try {
      const parsed = await parseSpreadsheetFile(file);
      setWorkbook(parsed);
    } catch (err: any) {
      alert(`Error reading file: ${err.message}`);
    }
  }, []);

  const handleLoadDemo = useCallback(() => {
    setWorkbook(buildDemoWorkbook());
  }, []);

  const handleSelectSheet = useCallback((name: string) => {
    setWorkbook(prev => prev ? { ...prev, activeSheetName: name } : prev);
  }, []);

  const handleRunAnalysis = useCallback(async (objective: string) => {
    if (!workbook) { alert('Please upload a spreadsheet or load the demo dataset first.'); return; }
    const activeSheet = workbook.sheets[workbook.activeSheetName];
    if (!activeSheet) { alert('Active worksheet is invalid.'); return; }

    setAgentState({
      stage: 'inspecting',
      stageLabel: 'Inspecting Dataset',
      progressPercent: 5,
      currentTask: 'Inspecting worksheet schema...',
      elapsedSeconds: 0,
      completedOperations: 0,
      runningOperations: 0,
      failedOperations: 0,
      totalOperations: 0,
      logs: [],
      plan: null,
      results: {},
      isAborted: false,
    });

    const runner = new AutonomousAgentRunner();
    runnerRef.current = runner;

    await runner.runAnalysis(objective, activeSheet.profile, activeSheet.records, workbook.fileName, {
      onStageChange: (stage, stageLabel, progress, currentTask) => {
        setAgentState(prev => ({ ...prev, stage, stageLabel, progressPercent: progress, currentTask }));
      },
      onLog: (log) => {
        setAgentState(prev => ({ ...prev, logs: [...prev.logs, log] }));
      },
      onPlanCreated: (plan) => {
        setAgentState(prev => ({ ...prev, plan, totalOperations: plan.operations.length }));
      },
      onOperationProgress: (op: PlannedToolStep) => {
        setAgentState(prev => {
          const ops = prev.plan?.operations || [];
          return {
            ...prev,
            completedOperations: ops.filter(o => o.status === 'completed').length,
            runningOperations: ops.filter(o => o.status === 'running').length,
            failedOperations: ops.filter(o => o.status === 'failed').length,
          };
        });
      },
      onCompleted: (rep) => {
        setActiveReport(rep);
        saveReportToHistory(rep);
        setHistory(getAnalysisHistory());
      },
      onError: (errMsg) => { console.error('Agent error:', errMsg); },
    });
  }, [workbook]);

  const handleCancelAnalysis = useCallback(() => {
    if (runnerRef.current) {
      runnerRef.current.cancel();
      setAgentState(prev => ({ ...prev, stage: 'cancelled', stageLabel: 'Analysis Cancelled', currentTask: 'Cancelled by user.' }));
    }
  }, []);

  const handleExportPdf = useCallback(() => { if (activeReport) exportReportToPdf(activeReport); }, [activeReport]);
  const handleExportExcel = useCallback(() => { if (activeReport) exportReportToExcel(activeReport); }, [activeReport]);
  const handleDeleteReport = useCallback((id: string) => {
    const updated = deleteReportFromHistory(id);
    setHistory(updated);
    setActiveReport(prev => prev?.id === id ? (updated[0] || null) : prev);
  }, []);
  const handleClearHistory = useCallback(() => {
    clearAllHistory();
    setHistory([]);
    setActiveReport(null);
  }, []);
  const handleSelectFromHistory = useCallback((rep: BIReport) => {
    setActiveReport(rep);
  }, []);

  return (
    <DataPilotContext.Provider value={{
      workbook, activeReport, history, agentState, isApiKeyConfigured,
      customObjective, isAgentActive,
      setWorkbook, setActiveReport, setCustomObjective,
      handleFileUpload, handleLoadDemo, handleSelectSheet,
      handleRunAnalysis, handleCancelAnalysis,
      handleExportPdf, handleExportExcel,
      handleDeleteReport, handleClearHistory, handleSelectFromHistory,
    }}>
      {children}
    </DataPilotContext.Provider>
  );
};
