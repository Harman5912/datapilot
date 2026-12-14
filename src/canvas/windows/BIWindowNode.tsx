import React, { useState } from 'react';
import { NodeProps } from '@xyflow/react';
import { BarChart2, RefreshCw } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { WorkspaceWindow } from '../WorkspaceWindow';
import { useDataPilot } from '../../context/DataPilotContext';

const CHART_COLORS = ['#D6B36A', '#10B981', '#6366F1', '#8B5CF6', '#EC4899', '#F59E0B'];

type ChartMode = 'line' | 'bar' | 'area' | 'donut';

export function BIWindowNode({ data }: { data: any }) {
  const { activeReport } = useDataPilot();
  const chartIndex: number = data.chartIndex ?? 0;
  const chart = activeReport?.charts?.[chartIndex];
  const [mode, setMode] = useState<ChartMode>('bar');

  const title = chart?.title || `Chart ${chartIndex + 1}`;
  const chartData = chart?.data || [];
  const xKey = chart?.xAxisKey || '';
  const yKey = chart?.yAxisKey || '';

  return (
    <WorkspaceWindow
      windowId={`bi_${chartIndex}`}
      title={title}
      icon={<BarChart2 size={13} />}
      accentColor="#8B5CF6"
      minimized={data.minimized}
      onMinimize={data.onMinimize}
      onClose={data.onClose}
      onFocus={data.onFocus}
      defaultWidth={520}
      defaultHeight={380}
    >
      {!chart || !chartData.length ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, color: '#9299A5' }}>
          <BarChart2 size={28} strokeWidth={1} />
          <p style={{ fontSize: 12 }}>Run analysis to generate visualizations</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          {/* Chart type switcher */}
          <div style={{ display: 'flex', gap: 4, padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.05)', flexShrink: 0 }}>
            {(['bar', 'line', 'area', 'donut'] as ChartMode[]).map(m => (
              <button key={m} onClick={() => setMode(m)} style={{
                padding: '3px 10px', borderRadius: 4, border: 'none', fontSize: 10, cursor: 'pointer',
                background: mode === m ? 'rgba(139,92,246,0.2)' : 'transparent',
                color: mode === m ? '#8B5CF6' : '#9299A5', fontWeight: mode === m ? 700 : 400,
                textTransform: 'capitalize',
              }}>{m}</button>
            ))}
            <span style={{ flex: 1 }} />
            {chart.subtitle && <span style={{ fontSize: 10, color: '#9299A5', alignSelf: 'center' }}>{chart.subtitle}</span>}
          </div>

          {/* Chart */}
          <div style={{ flex: 1, padding: '8px 4px', overflow: 'hidden' }} className="nodrag">
            <ResponsiveContainer width="100%" height="100%">
              {mode === 'donut' ? (
                <PieChart>
                  <Pie data={chartData} cx="50%" cy="50%" innerRadius="45%" outerRadius="70%"
                    dataKey={yKey} nameKey={xKey} paddingAngle={2}>
                    {chartData.map((_: any, i: number) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 10, color: '#9299A5' }} />
                </PieChart>
              ) : mode === 'line' ? (
                <LineChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey={xKey} tick={{ fontSize: 9, fill: '#9299A5' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 9, fill: '#9299A5' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey={yKey} stroke="#D6B36A" strokeWidth={2} dot={false} />
                </LineChart>
              ) : mode === 'area' ? (
                <AreaChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey={xKey} tick={{ fontSize: 9, fill: '#9299A5' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 9, fill: '#9299A5' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey={yKey} stroke="#8B5CF6" fill="url(#areaGrad)" strokeWidth={2} />
                </AreaChart>
              ) : (
                <BarChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey={xKey} tick={{ fontSize: 9, fill: '#9299A5' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 9, fill: '#9299A5' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey={yKey} fill="#D6B36A" radius={[3, 3, 0, 0]}>
                    {chartData.map((_: any, i: number) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </WorkspaceWindow>
  );
}

const tooltipStyle: React.CSSProperties = {
  background: '#151920',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 6,
  fontSize: 11,
  color: '#F4F0E8',
};
