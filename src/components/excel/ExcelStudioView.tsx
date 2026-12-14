import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Copy,
  Check,
  Download,
  Layers,
  ArrowRight,
  HelpCircle,
  Table,
  Sparkles,
  Calculator
} from 'lucide-react';
import { BIReport } from '../../types/report';
import { SheetProfile } from '../../types/dataset';

interface ExcelStudioViewProps {
  report: BIReport | null;
  profile?: SheetProfile;
}

export const ExcelStudioView: React.FC<ExcelStudioViewProps> = ({ report, profile }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const formulas = [
    {
      title: 'Dynamic Array Filter & Sort (High-Value Outliers)',
      formula: `=SORT(FILTER(A2:I421, F2:F421 > 52000), 6, -1)`,
      category: 'Dynamic Arrays (Excel 365 / 2021+)',
      explanation: 'Dynamically extracts all transactions where Revenue > $52,000 (IQR outlier threshold) and sorts them descending by revenue.',
      exampleOutput: 'Returns spilled 2D grid containing all 17 anomalous enterprise transactions.',
    },
    {
      title: 'Multi-Condition SUMIFS for Regional Product Revenue',
      formula: `=SUMIFS(F:F, B:B, "Enterprise Analytics Suite", C:C, "North America")`,
      category: 'Targeted Aggregation',
      explanation: 'Calculates total revenue strictly for Enterprise Suite transactions closed in the North America region.',
      exampleOutput: '$1,324,500',
    },
    {
      title: 'Error-Resilient XLOOKUP for Transaction Auditing',
      formula: `=XLOOKUP(A2, Sales_Transactions!A:A, Sales_Transactions!F:F, "Transaction Not Found", 0)`,
      category: 'Lookup & Reference',
      explanation: 'Modern XLOOKUP searching for a transaction date or ID, safely returning revenue with a custom missing error handler.',
      exampleOutput: '$42,500',
    },
    {
      title: 'LET Function for Dynamic Gross Margin Scoring',
      formula: `=LET(rev, F2, cost, G2, profit, rev - cost, margin, profit / rev, IF(margin > 0.62, "High Margin (>62%)", "Standard"))`,
      category: 'Advanced Calculation (LET / LAMBDA)',
      explanation: 'Assigns local variables for revenue and cost to evaluate margin in a single performant formula without helper columns.',
      exampleOutput: '"High Margin (>62%)"',
    },
  ];

  const pivotBlueprints = [
    {
      name: 'Regional Product Performance Pivot',
      rows: ['Region', 'Product'],
      columns: ['Sales Channel'],
      values: ['Sum of Revenue', 'Average of Margin %'],
      filters: ['Transaction Date (Month)'],
      purpose: 'Identifies channel and regional concentration to discover where product adoption is lagging.',
    },
    {
      name: 'Monthly Revenue & Outlier Audit Pivot',
      rows: ['Transaction Date (Grouped by Month)'],
      columns: ['Is Outlier Deal'],
      values: ['Sum of Revenue', 'Count of Transactions'],
      filters: ['Region'],
      purpose: 'Exposes period contraction dips (May / August) and measures reliance on high-ticket enterprise contracts.',
    },
  ];

  const handleCopy = (idx: number, formula: string) => {
    navigator.clipboard.writeText(formula);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Top Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-[#151920] via-[#1A202A] to-[#151920] border border-[#D6B36A]/30 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-widest text-[#D6B36A] mb-2">
            <FileSpreadsheet className="w-4 h-4 text-[#10B981]" />
            <span>Excel Financial Modeling Studio</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-[#F4F0E8] tracking-tight">
            Production Excel Formulas & Pivot Blueprints
          </h2>
          <p className="text-sm text-[#9299A5] mt-1 max-w-2xl">
            Modern dynamic array formulas (`FILTER`, `SORT`, `LET`), multi-condition `SUMIFS`, and turn-key Pivot Table blueprints tailored to your dataset.
          </p>
        </div>

        <button
          onClick={() => {
            const all = formulas.map((f) => `// ${f.title}\n${f.formula}\n\n`).join('');
            navigator.clipboard.writeText(all);
            alert('All Excel formulas copied to clipboard!');
          }}
          className="flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-bold text-[#0B0D10] bg-[#D6B36A] hover:bg-[#E7C98A] transition-all shadow-md shadow-[#D6B36A]/20"
        >
          <Copy className="w-4 h-4" />
          <span>Copy All Formulas</span>
        </button>
      </div>

      {/* Modern Formulas Grid */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-[#F4F0E8] flex items-center space-x-2 font-mono">
          <Calculator className="w-4 h-4 text-[#D6B36A]" />
          <span>Ready-To-Use Modern Excel Formulas</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {formulas.map((item, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-[#151920] border border-white/8 hover:border-[#D6B36A]/40 transition-all space-y-3 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-mono text-[#D6B36A] font-bold">
                    {item.title}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0B0D10] text-[#9299A5] border border-white/5">
                    {item.category}
                  </span>
                </div>

                <p className="text-xs text-[#9299A5] mb-2 leading-relaxed">
                  {item.explanation}
                </p>

                {/* Formula Box */}
                <div className="relative group">
                  <pre className="p-3 rounded-xl bg-[#0B0D10] border border-white/5 text-xs font-mono text-[#10B981] overflow-x-auto leading-relaxed">
                    {item.formula}
                  </pre>
                  <button
                    onClick={() => handleCopy(idx, item.formula)}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-[#151920] border border-white/10 text-[#9299A5] hover:text-[#D6B36A] transition-all opacity-0 group-hover:opacity-100"
                    title="Copy formula"
                  >
                    {copiedIndex === idx ? (
                      <Check className="w-3.5 h-3.5 text-[#10B981]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[11px] font-mono text-[#9299A5]">
                <span>Sample Return: <strong className="text-[#F4F0E8]">{item.exampleOutput}</strong></span>
                <button
                  onClick={() => handleCopy(idx, item.formula)}
                  className="text-[#D6B36A] hover:underline flex items-center space-x-1"
                >
                  <span>{copiedIndex === idx ? 'Copied' : 'Copy'}</span>
                  <Copy className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pivot Table Blueprints Section */}
      <div className="p-6 md:p-8 rounded-3xl bg-[#151920] border border-white/8 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Table className="w-4 h-4 text-[#D6B36A]" />
            <h3 className="text-base font-bold text-[#F4F0E8]">
              Recommended Excel Pivot Table Architectures
            </h3>
          </div>
          <span className="text-xs font-mono text-[#9299A5]">Step-by-step Pivot Setup</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pivotBlueprints.map((p, idx) => (
            <div key={idx} className="p-5 rounded-2xl bg-[#0B0D10] border border-white/5 space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="font-bold text-[#F4F0E8]">{p.name}</span>
                <span className="text-[10px] text-[#D6B36A]">Blueprint #{idx + 1}</span>
              </div>
              <p className="text-xs text-[#9299A5] font-sans">{p.purpose}</p>

              <div className="space-y-1.5 text-[11px]">
                <div>
                  <span className="text-[#D6B36A]">Rows: </span>
                  <span className="text-[#F4F0E8]">{p.rows.join(' ➔ ')}</span>
                </div>
                <div>
                  <span className="text-[#6366F1]">Columns: </span>
                  <span className="text-[#F4F0E8]">{p.columns.join(', ')}</span>
                </div>
                <div>
                  <span className="text-[#10B981]">Values: </span>
                  <span className="text-[#F4F0E8]">{p.values.join(', ')}</span>
                </div>
                <div>
                  <span className="text-[#F59E0B]">Report Filter: </span>
                  <span className="text-[#F4F0E8]">{p.filters.join(', ')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
