import { BIReport } from '../types/report';

const STORAGE_KEY = 'datapilot_analysis_history_v1';

export function saveReportToHistory(report: BIReport): void {
  try {
    const existing = getAnalysisHistory();
    // Prepend new report and limit to latest 20
    const updated = [report, ...existing.filter(r => r.id !== report.id)].slice(0, 20);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn('Failed to save report to local storage:', err);
  }
}

export function getAnalysisHistory(): BIReport[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    return JSON.parse(data);
  } catch (err) {
    console.warn('Failed to retrieve analysis history:', err);
    return [];
  }
}

export function deleteReportFromHistory(id: string): BIReport[] {
  try {
    const existing = getAnalysisHistory();
    const updated = existing.filter(r => r.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.warn('Failed to delete report:', err);
    return [];
  }
}

export function clearAllHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.warn('Failed to clear history:', err);
  }
}
