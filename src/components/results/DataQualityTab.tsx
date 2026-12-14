import React from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  FileSpreadsheet,
  CheckCircle2,
  Copy,
  Layers,
  HelpCircle,
  TrendingUp,
  Activity
} from 'lucide-react';
import { SheetProfile } from '../../types/dataset';
import { BIReport } from '../../types/report';

interface DataQualityTabProps {
  profile: SheetProfile;
  report: BIReport;
}

export const DataQualityTab: React.FC<DataQualityTabProps> = ({ profile, report }) => {
  const healthScore = report.dataQuality.healthScore;

  // Identify problematic columns
  const problematicCols = profile.columns.filter(
    (c) => c.nullPercentage > 0 || c.type === 'mixed'
  );

  return (
    <div className="space-y-6">
      {/* Top Health Score Banner */}
      <div className="p-6 md:p-8 rounded-2xl bg-[#151920] border border-white/8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center space-x-5">
          <div className="relative flex items-center justify-center w-20 h-20 rounded-2xl bg-[#1C222B] border border-[#10B981]/40 shadow-lg shadow-[#10B981]/10 flex-shrink-0">
            <span className="text-2xl font-bold font-mono text-[#10B981]">
              {healthScore}%
            </span>
          </div>
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono uppercase text-[#10B981] mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Dataset Integrity Score</span>
            </div>
            <h3 className="text-xl font-bold text-[#F4F0E8] tracking-tight">
              {healthScore >= 90
                ? 'High Quality Production Dataset'
                : healthScore >= 75
                ? 'Satisfactory Quality with Minor Gaps'
                : 'Data Quality Attention Recommended'}
            </h3>
            <p className="text-xs text-[#9299A5] mt-1 max-w-xl">
              Deterministic audit completed across all {profile.rowCount.toLocaleString()} records and {profile.columnCount} columns. Raw records preserved in original state without synthetic imputation.
            </p>
          </div>
        </div>

        {/* Audit Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-[#0B0D10] border border-white/5 text-center min-w-[95px]">
            <span className="text-[10px] font-mono text-[#9299A5] uppercase">Records</span>
            <p className="text-base font-bold font-mono text-[#F4F0E8] mt-0.5">
              {profile.rowCount.toLocaleString()}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[#0B0D10] border border-white/5 text-center min-w-[95px]">
            <span className="text-[10px] font-mono text-[#9299A5] uppercase">Columns</span>
            <p className="text-base font-bold font-mono text-[#F4F0E8] mt-0.5">
              {profile.columnCount}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[#0B0D10] border border-white/5 text-center min-w-[95px]">
            <span className="text-[10px] font-mono text-[#9299A5] uppercase">Missing Cells</span>
            <p className={`text-base font-bold font-mono mt-0.5 ${profile.missingValuesTotal > 0 ? 'text-[#F59E0B]' : 'text-[#10B981]'}`}>
              {profile.missingValuesTotal}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[#0B0D10] border border-white/5 text-center min-w-[95px]">
            <span className="text-[10px] font-mono text-[#9299A5] uppercase">Duplicates</span>
            <p className={`text-base font-bold font-mono mt-0.5 ${profile.duplicateRowsCount > 0 ? 'text-[#EF4444]' : 'text-[#10B981]'}`}>
              {profile.duplicateRowsCount}
            </p>
          </div>
        </div>
      </div>

      {/* Potential Data Anomalies & Recommendations */}
      {problematicCols.length > 0 ? (
        <div className="p-6 rounded-2xl bg-[#151920] border border-white/8 space-y-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />
            <h4 className="text-sm font-bold text-[#F4F0E8]">
              Observed Data Gaps & Advisory
            </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {problematicCols.map((col) => (
              <div
                key={col.name}
                className="p-4 rounded-xl bg-[#0B0D10] border border-white/5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold font-mono text-[#F4F0E8]">{col.name}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/20">
                    {col.nullPercentage}% Null ({col.nullCount} records)
                  </span>
                </div>
                <p className="text-xs text-[#9299A5] leading-relaxed">
                  Consider reviewing missing values in the <strong className="text-[#F4F0E8]">{col.name}</strong> column before downstream machine-learning modeling. Analytical calculations safely bypassed missing cells without zero-filling.
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="p-5 rounded-2xl bg-[#151920] border border-white/8 flex items-center space-x-3 text-xs text-[#10B981]">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>Zero null values or structural gaps detected. Dataset is 100% complete across all attributes.</span>
        </div>
      )}

      {/* Complete Column-by-Column Data Health Table */}
      <div className="p-6 rounded-2xl bg-[#151920] border border-white/8 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4 text-[#D6B36A]" />
            <h4 className="text-sm font-bold text-[#F4F0E8]">Detailed Column Profiles</h4>
          </div>
          <span className="text-xs font-mono text-[#9299A5]">{profile.columns.length} columns inspected</span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-white/5">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#1C222B] text-[#D6B36A] uppercase text-[10px] tracking-wider border-b border-white/5">
              <tr>
                <th className="py-2.5 px-3">Column Name</th>
                <th className="py-2.5 px-3">Inferred Type</th>
                <th className="py-2.5 px-3">Completeness</th>
                <th className="py-2.5 px-3">Distinct Values</th>
                <th className="py-2.5 px-3">Role Classification</th>
                <th className="py-2.5 px-3">Sample Range / Stats</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-[#F4F0E8]/90">
              {profile.columns.map((col) => (
                <tr key={col.name} className="hover:bg-white/[0.02]">
                  <td className="py-2.5 px-3 font-semibold text-[#F4F0E8]">{col.name}</td>
                  <td className="py-2.5 px-3 uppercase text-[10px]">{col.type}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] ${
                        col.nullPercentage === 0
                          ? 'text-[#10B981] bg-[#10B981]/10'
                          : 'text-[#F59E0B] bg-[#F59E0B]/10'
                      }`}
                    >
                      {(100 - col.nullPercentage).toFixed(1)}% full
                    </span>
                  </td>
                  <td className="py-2.5 px-3">{col.uniqueCount} unique</td>
                  <td className="py-2.5 px-3">
                    {col.isPotentialMeasure ? (
                      <span className="text-[#D6B36A]">Numerical Measure</span>
                    ) : col.isPotentialDate ? (
                      <span className="text-[#10B981]">Temporal Dimension</span>
                    ) : (
                      <span className="text-[#9299A5]">Categorical Dimension</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-[#9299A5]">
                    {col.avg !== undefined
                      ? `avg: ${col.avg.toLocaleString()} (min: ${col.min}, max: ${col.max})`
                      : col.sampleValues.slice(0, 3).join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
