import { AnalysisToolName, ToolInvocation, AnyToolResult } from './tools';

export type AgentStage =
  | 'idle'
  | 'inspecting'
  | 'understanding'
  | 'planning'
  | 'executing'
  | 'interpreting'
  | 'verifying'
  | 'completed'
  | 'failed'
  | 'cancelled';

export interface PlannedToolStep {
  id: string;
  tool: AnalysisToolName;
  params: Record<string, any>;
  reason: string;
  expectedOutcome: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  result?: AnyToolResult;
  error?: string;
  executionTimeMs?: number;
}

export interface AgentPlan {
  objective: string;
  selectedColumns: string[];
  rationale: string;
  operations: PlannedToolStep[];
}

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  stage: AgentStage;
  message: string;
  level: 'info' | 'success' | 'warning' | 'error';
  evidenceId?: string;
}

export interface AgentExecutionState {
  stage: AgentStage;
  stageLabel: string;
  progressPercent: number;
  currentTask: string;
  elapsedSeconds: number;
  completedOperations: number;
  runningOperations: number;
  failedOperations: number;
  totalOperations: number;
  logs: ActivityLogItem[];
  plan: AgentPlan | null;
  results: Record<string, AnyToolResult>; // keyed by evidenceId
  isAborted: boolean;
}
