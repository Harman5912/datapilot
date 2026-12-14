import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ScatterChart,
  Scatter
} from 'recharts';
import {
  BarChart3,
  LineChart as LineChartIcon,
  PieChart as PieChartIcon,
  Layers,
  Maximize2,
  TrendingUp,
  Download
} from 'lucide-react';
import { BIReport, ChartRecommendation } from '../../types/report';

interface VisualAnalyticsTabProps {
  report: BIReport;
}

export const VisualAnalyticsTab: React.FC<VisualAnalyticsTabProps> = ({ report }) => {
  const [activeChartIndex, setActiveChartIndex] = useState<number>(0);

  // Palette aligned with brand identity
  const COLORS = ['#D6B36A', '#10B981', '#6366F1', '#EC4899', '#F59E0B', '#3B82F6', '#8B5CF6'];

  const charts: ChartRecommendation[] = report.charts && report.charts.length > 0 ? report.charts : [];

  if (charts.length === 0) {
    return (
      <div className="p-12 text-center rounded-2xl bg-[#151920] border border-white/8 text-[#9299A5]">
        <BarChart3 className="w-12 h-12 mx-auto mb-3 text-[#D6B36A]/50" />
        <h3 className="text-base font-bold text-[#F4F0E8]">No Direct Charts Formulated</h3>
        <p className="text-xs text-[#9299A5] mt-1">
          The selected operations focused on tabular/scalar metrics.
        </p>
      </div>
    );
  }

  const currentChart = charts[activeChartIndex] || charts[0];

  const formatTooltipValue = (value: any) => {
    if (typeof value === 'number') {
      if (value > 1000) return value.toLocaleString();
      return value.toFixed(2);
    }
    return value;
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="p-3 rounded-xl bg-[#0B0D10] border border-white/10 shadow-xl font-mono text-xs">
          <p className="font-semibold text-[#F4F0E8] mb-1">{label}</p>
          {payload.map((item: any, idx: number) => (
            <div key={idx} className="flex items-center space-x-2 text-[#D6B36A]">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color || '#D6B36A' }} />
              <span className="text-[#9299A5]">{item.name || 'Value'}:</span>
              <span className="font-bold">{formatTooltipValue(item.value)}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Chart Selector Carousel / Tab bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#151920] border border-white/8">
        <div className="flex flex-wrap items-center gap-2">
          {charts.map((c, idx) => (
            <button
              key={c.id || idx}
              onClick={() => setActiveChartIndex(idx)}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-mono transition-all ${
                activeChartIndex === idx
                  ? 'bg-[#D6B36A] text-[#0B0D10] font-bold shadow-md shadow-[#D6B36A]/10'
                  : 'bg-[#0B0D10] text-[#9299A5] hover:text-[#F4F0E8] border border-white/5'
              }`}
            >
              {c.chartType === 'line' ? (
                <LineChartIcon className="w-3.5 h-3.5" />
              ) : c.chartType === 'donut' || c.chartType === 'pie' ? (
                <PieChartIcon className="w-3.5 h-3.5" />
              ) : (
                <BarChart3 className="w-3.5 h-3.5" />
              )}
              <span>{c.title}</span>
            </button>
          ))}
        </div>

        <span className="text-xs font-mono text-[#D6B36A]">
          Evidence: {currentChart.evidenceId}
        </span>
      </div>

      {/* Main Active Chart Card */}
      <div className="p-6 md:p-8 rounded-2xl bg-[#151920] border border-white/8 space-y-6">
        <div>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#F4F0E8] tracking-tight">
              {currentChart.title}
            </h3>
            <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-[#1C222B] text-[#D6B36A] border border-white/5">
              {currentChart.chartType.replace('_', ' ')}
            </span>
          </div>
          <p className="text-xs text-[#9299A5] mt-1 font-mono">
            {currentChart.subtitle}
          </p>
        </div>

        {/* Chart Render Canvas */}
        <div className="h-96 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            {currentChart.chartType === 'line' ? (
              <LineChart data={currentChart.data} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#232936" />
                <XAxis dataKey={currentChart.xAxisKey} stroke="#9299A5" fontSize={11} tickLine={false} />
                <YAxis stroke="#9299A5" fontSize={11} tickLine={false} tickFormatter={(val) => val > 1000 ? `${(val/1000).toFixed(0)}k` : val} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'monospace', color: '#9299A5' }} />
                <Line
                  type="monotone"
                  dataKey={currentChart.yAxisKey}
                  name={currentChart.yAxisLabel || currentChart.yAxisKey}
                  stroke="#D6B36A"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#D6B36A', stroke: '#0B0D10', strokeWidth: 1.5 }}
                  activeDot={{ r: 6, fill: '#FFF0D0' }}
                />
              </LineChart>
            ) : currentChart.chartType === 'area' ? (
              <AreaChart data={currentChart.data} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
                <defs>
                  <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D6B36A" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#D6B36A" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#232936" />
                <XAxis dataKey={currentChart.xAxisKey} stroke="#9299A5" fontSize={11} tickLine={false} />
                <YAxis stroke="#9299A5" fontSize={11} tickLine={false} tickFormatter={(val) => val > 1000 ? `${(val/1000).toFixed(0)}k` : val} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey={currentChart.yAxisKey}
                  stroke="#D6B36A"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#goldGradient)"
                />
              </AreaChart>
            ) : currentChart.chartType === 'donut' || currentChart.chartType === 'pie' ? (
              <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'monospace' }} />
                <Pie
                  data={currentChart.data}
                  dataKey={currentChart.yAxisKey}
                  nameKey={currentChart.xAxisKey}
                  cx="50%"
                  cy="50%"
                  innerRadius={currentChart.chartType === 'donut' ? 70 : 0}
                  outerRadius={120}
                  paddingAngle={currentChart.chartType === 'donut' ? 4 : 0}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {currentChart.data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            ) : (
              // Default to Bar Chart
              <BarChart data={currentChart.data} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#232936" />
                <XAxis dataKey={currentChart.xAxisKey} stroke="#9299A5" fontSize={11} tickLine={false} />
                <YAxis stroke="#9299A5" fontSize={11} tickLine={false} tickFormatter={(val) => val > 1000 ? `${(val/1000).toFixed(0)}k` : val} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'monospace' }} />
                <Bar
                  dataKey={currentChart.yAxisKey}
                  name={currentChart.yAxisLabel || currentChart.yAxisKey}
                  fill="#D6B36A"
                  radius={[6, 6, 0, 0]}
                >
                  {currentChart.data.map((_, index) => (
                    <Cell key={`bar-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Data Points Grid Preview */}
        <div className="pt-4 border-t border-white/5">
          <span className="text-xs font-mono text-[#9299A5] uppercase tracking-wider block mb-2">
            Underlying Calculated Data Points
          </span>
          <div className="flex flex-wrap gap-2">
            {currentChart.data.map((dp: any, idx: number) => (
              <div
                key={idx}
                className="px-2.5 py-1 rounded-lg bg-[#0B0D10] border border-white/5 text-[11px] font-mono flex items-center space-x-2"
              >
                <span className="text-[#9299A5]">{dp[currentChart.xAxisKey]}:</span>
                <span className="text-[#D6B36A] font-bold">
                  {formatTooltipValue(dp[currentChart.yAxisKey])}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
