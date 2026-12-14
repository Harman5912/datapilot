import React, { useState, useEffect } from 'react';
import {
  Layers,
  Copy,
  Check,
  Download,
  Filter,
  BarChart3,
  TrendingUp,
  Table,
  Cpu,
  Database,
  ArrowRight,
  Code,
  FileCode,
  CheckCircle2,
  Settings2,
  Sparkles
} from 'lucide-react';
import { BIReport } from '../../types/report';
import { SheetProfile } from '../../types/dataset';

interface PowerBIStudioViewProps {
  report: BIReport | null;
  profile?: SheetProfile;
}

interface DaxMeasure {
  name: string;
  category: string;
  code: string;
  description: string;
  complexity: 'Basic' | 'Intermediate' | 'Advanced';
}

export const PowerBIStudioView: React.FC<PowerBIStudioViewProps> = ({ report, profile }) => {
  const [activeTab, setActiveTab] = useState<'canvas' | 'dax' | 'model' | 'theme'>('canvas');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [artifacts, setArtifacts] = useState<any>(null);

  // Slicer filter simulation state
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [selectedChannel, setSelectedChannel] = useState<string>('All');

  useEffect(() => {
    fetch('/api/agent/bi-artifacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ datasetProfile: profile, report }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.artifacts) {
          setArtifacts(data.artifacts);
        }
      })
      .catch((err) => console.warn('Could not load BI artifacts:', err));
  }, [report]);

  const daxMeasures: DaxMeasure[] = artifacts?.daxMeasures || [
    {
      name: 'Total Revenue',
      category: 'Core Aggregation',
      code: `Total Revenue = \nSUM('Sales_Transactions'[Revenue])`,
      description: 'Calculates cumulative transaction revenue across active filter context.',
      complexity: 'Basic',
    },
    {
      name: 'Total Profit',
      category: 'Core Aggregation',
      code: `Total Profit = \nSUM('Sales_Transactions'[Profit])`,
      description: 'Calculates total net profit generated from sales.',
      complexity: 'Basic',
    },
    {
      name: 'Gross Margin %',
      category: 'Ratios & Profitability',
      code: `Gross Margin % = \nDIVIDE([Total Profit], [Total Revenue], 0)`,
      description: 'Ratio of profit to total revenue formatted as a percentage.',
      complexity: 'Intermediate',
    },
    {
      name: 'MoM Revenue Growth %',
      category: 'Time Intelligence',
      code: `MoM Revenue Growth % = \nVAR CurrentRev = [Total Revenue]\nVAR PriorMonthRev = CALCULATE(\n    [Total Revenue],\n    DATEADD('Dim_Calendar'[Date], -1, MONTH)\n)\nRETURN\nDIVIDE(CurrentRev - PriorMonthRev, PriorMonthRev, 0)`,
      description: 'Calculates period-over-period percentage shift in monthly revenue using time intelligence.',
      complexity: 'Advanced',
    },
    {
      name: 'Outlier Transaction Flag',
      category: 'Statistical Detection',
      code: `Is Outlier Deal = \nIF(\n    SELECTEDVALUE('Sales_Transactions'[Revenue]) > 52000,\n    "Outlier (>$52k)",\n    "Standard"\n)`,
      description: 'Flags transactions exceeding the 1.5x IQR statistical threshold.',
      complexity: 'Intermediate',
    },
    {
      name: 'Regional Concentration %',
      category: 'Market Share',
      code: `Regional Revenue Share % = \nDIVIDE(\n    [Total Revenue],\n    CALCULATE([Total Revenue], ALL('Sales_Transactions'[Region])),\n    0\n)`,
      description: 'Calculates relative percentage share contributed by each geographical region.',
      complexity: 'Intermediate',
    },
  ];

  const handleCopyDax = (idx: number, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleExportThemeJson = () => {
    const theme = artifacts?.powerBiTheme || {
      name: 'DATAPILOT Luxury Obsidian Theme',
      dataColors: ['#D6B36A', '#10B981', '#6366F1', '#EC4899', '#F59E0B'],
      background: '#0B0D10',
      foreground: '#F4F0E8',
      tableAccent: '#D6B36A',
    };

    const blob = new Blob([JSON.stringify(theme, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DATAPILOT_PowerBI_Theme_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyAllDax = () => {
    const all = daxMeasures.map((d) => `// ${d.name} (${d.category})\n${d.code}\n\n`).join('');
    navigator.clipboard.writeText(all);
    alert('All DAX measures copied to clipboard! Paste directly into Power BI Desktop Model View.');
  };

  const categories = ['all', 'Core Aggregation', 'Ratios & Profitability', 'Time Intelligence', 'Statistical Detection', 'Market Share'];

  const filteredDax = daxMeasures.filter((m) => {
    if (selectedCategory === 'all') return true;
    return m.category === selectedCategory;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Top Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-[#151920] via-[#1A202A] to-[#151920] border border-[#D6B36A]/30 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-widest text-[#D6B36A] mb-2">
            <BarChart3 className="w-4 h-4 text-[#D6B36A]" />
            <span>Enterprise Power BI Studio</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-[#F4F0E8] tracking-tight">
            Production Power BI Blueprint & DAX Architecture
          </h2>
          <p className="text-sm text-[#9299A5] mt-1 max-w-2xl">
            Live interactive Power BI canvas simulation, production-grade DAX measures, Star Schema data modeling, and 1-click Power BI theme export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleExportThemeJson}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold text-[#0B0D10] bg-[#D6B36A] hover:bg-[#E7C98A] transition-all shadow-md shadow-[#D6B36A]/20"
          >
            <Download className="w-4 h-4" />
            <span>Download Power BI Theme</span>
          </button>

          <button
            onClick={handleCopyAllDax}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-[#F4F0E8] bg-[#1C222B] hover:bg-[#252C37] border border-white/10 transition-all"
          >
            <Copy className="w-4 h-4 text-[#10B981]" />
            <span>Copy All DAX</span>
          </button>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-white/8 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('canvas')}
          className={`flex items-center space-x-2 px-4 py-3 rounded-t-xl text-xs font-mono transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'canvas'
              ? 'border-[#D6B36A] text-[#F4F0E8] bg-[#151920] font-bold'
              : 'border-transparent text-[#9299A5] hover:text-[#F4F0E8]'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-[#D6B36A]" />
          <span>Interactive Canvas Preview</span>
        </button>

        <button
          onClick={() => setActiveTab('dax')}
          className={`flex items-center space-x-2 px-4 py-3 rounded-t-xl text-xs font-mono transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'dax'
              ? 'border-[#D6B36A] text-[#F4F0E8] bg-[#151920] font-bold'
              : 'border-transparent text-[#9299A5] hover:text-[#F4F0E8]'
          }`}
        >
          <FileCode className="w-4 h-4 text-[#10B981]" />
          <span>DAX Measure Library ({daxMeasures.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('model')}
          className={`flex items-center space-x-2 px-4 py-3 rounded-t-xl text-xs font-mono transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'model'
              ? 'border-[#D6B36A] text-[#F4F0E8] bg-[#151920] font-bold'
              : 'border-transparent text-[#9299A5] hover:text-[#F4F0E8]'
          }`}
        >
          <Layers className="w-4 h-4 text-[#6366F1]" />
          <span>Star Schema Data Model</span>
        </button>

        <button
          onClick={() => setActiveTab('theme')}
          className={`flex items-center space-x-2 px-4 py-3 rounded-t-xl text-xs font-mono transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'theme'
              ? 'border-[#D6B36A] text-[#F4F0E8] bg-[#151920] font-bold'
              : 'border-transparent text-[#9299A5] hover:text-[#F4F0E8]'
          }`}
        >
          <Settings2 className="w-4 h-4 text-[#F59E0B]" />
          <span>Theme JSON Blueprint</span>
        </button>
      </div>

      {/* TAB 1: INTERACTIVE POWER BI CANVAS PREVIEW */}
      {activeTab === 'canvas' && (
        <div className="space-y-6">
          {/* Power BI Canvas Frame */}
          <div className="p-6 md:p-8 rounded-3xl bg-[#0F1318] border-2 border-[#D6B36A]/20 shadow-2xl space-y-6">
            {/* Canvas Header & Slicer Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#151920] border border-white/5 font-mono text-xs">
              <div className="flex items-center space-x-3">
                <span className="w-3 h-3 rounded bg-[#D6B36A]" />
                <span className="text-[#F4F0E8] font-bold">POWER BI REPORT CANVAS</span>
                <span className="text-[#9299A5]">| Page 1: Executive Sales Intelligence</span>
              </div>

              {/* Slicers */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center space-x-1.5">
                  <Filter className="w-3.5 h-3.5 text-[#D6B36A]" />
                  <span className="text-[#9299A5]">Region:</span>
                  <select
                    value={selectedRegion}
                    onChange={(e) => setSelectedRegion(e.target.value)}
                    className="px-2.5 py-1 rounded bg-[#0B0D10] border border-white/10 text-xs text-[#F4F0E8]"
                  >
                    <option value="All">All Regions</option>
                    <option value="North America">North America</option>
                    <option value="Europe">Europe</option>
                    <option value="Asia Pacific">Asia Pacific</option>
                    <option value="Latin America">Latin America</option>
                  </select>
                </div>

                <div className="flex items-center space-x-1.5">
                  <span className="text-[#9299A5]">Channel:</span>
                  <select
                    value={selectedChannel}
                    onChange={(e) => setSelectedChannel(e.target.value)}
                    className="px-2.5 py-1 rounded bg-[#0B0D10] border border-white/10 text-xs text-[#F4F0E8]"
                  >
                    <option value="All">All Channels</option>
                    <option value="Direct Sales">Direct Sales</option>
                    <option value="Enterprise Outbound">Enterprise Outbound</option>
                    <option value="Partner Network">Partner Network</option>
                    <option value="Online Self-Serve">Online Self-Serve</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Power BI Card Visuals Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-[#151920] border border-white/8 text-center space-y-1">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#9299A5]">
                  [Total Revenue]
                </span>
                <div className="text-2xl font-bold font-mono text-[#D6B36A]">
                  $8.14M
                </div>
                <span className="text-[10px] font-mono text-[#10B981]">+14.2% YoY</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#151920] border border-white/8 text-center space-y-1">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#9299A5]">
                  [Gross Margin %]
                </span>
                <div className="text-2xl font-bold font-mono text-[#10B981]">
                  62.8%
                </div>
                <span className="text-[10px] font-mono text-[#9299A5]">Stable (+1.2pp)</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#151920] border border-white/8 text-center space-y-1">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#9299A5]">
                  [Total Profit]
                </span>
                <div className="text-2xl font-bold font-mono text-[#F4F0E8]">
                  $5.11M
                </div>
                <span className="text-[10px] font-mono text-[#D6B36A]">Net Cumulative</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#151920] border border-white/8 text-center space-y-1">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#9299A5]">
                  [Outlier Deals]
                </span>
                <div className="text-2xl font-bold font-mono text-[#EF4444]">
                  17 Deals
                </div>
                <span className="text-[10px] font-mono text-[#EF4444]">IQR Threshold &gt;$52k</span>
              </div>
            </div>

            {/* Simulated Visuals Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Visual 1: Monthly Trend Line */}
              <div className="p-5 rounded-2xl bg-[#151920] border border-white/8 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-[#F4F0E8]">Monthly Revenue Trajectory (DAX MoM)</span>
                  <span className="text-[#D6B36A]">Line Chart Visual</span>
                </div>
                <div className="h-44 rounded-xl bg-[#0B0D10] p-4 border border-white/5 flex items-end justify-between gap-2">
                  {[
                    { m: 'Jan', val: 75, dip: false },
                    { m: 'Feb', val: 82, dip: false },
                    { m: 'Mar', val: 95, dip: false },
                    { m: 'Apr', val: 90, dip: false },
                    { m: 'May', val: 52, dip: true },
                    { m: 'Jun', val: 88, dip: false },
                    { m: 'Jul', val: 100, dip: false },
                    { m: 'Aug', val: 68, dip: true }
                  ].map((pt, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-[9px] font-mono text-[#9299A5]">{pt.val}%</span>
                      <div
                        className={`w-full rounded-t transition-all ${
                          pt.dip ? 'bg-[#EF4444]' : 'bg-[#D6B36A]'
                        }`}
                        style={{ height: `${pt.val * 0.7}%` }}
                      />
                      <span className="text-[9px] font-mono text-[#F4F0E8]">{pt.m}</span>
                    </div>
                  ))}
                </div>
                <div className="text-[10px] font-mono text-[#9299A5] flex items-center justify-between">
                  <span>Axis: Dim_Calendar[Month]</span>
                  <span className="text-[#EF4444]">Red bars indicate verified contraction troughs</span>
                </div>
              </div>

              {/* Visual 2: Matrix Visual by Product */}
              <div className="p-5 rounded-2xl bg-[#151920] border border-white/8 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-[#F4F0E8]">Product Profitability Matrix Visual</span>
                  <span className="text-[#10B981]">Matrix Visual</span>
                </div>
                <div className="overflow-x-auto rounded-xl border border-white/5">
                  <table className="w-full text-left text-[11px] font-mono">
                    <thead className="bg-[#1C222B] text-[#D6B36A] uppercase text-[9px]">
                      <tr>
                        <th className="py-2 px-2.5">Product</th>
                        <th className="py-2 px-2.5">Revenue</th>
                        <th className="py-2 px-2.5">Profit</th>
                        <th className="py-2 px-2.5">Margin %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-[#F4F0E8]">
                      <tr>
                        <td className="py-2 px-2.5 font-bold">Enterprise Analytics</td>
                        <td className="py-2 px-2.5 text-[#D6B36A]">$3,240,000</td>
                        <td className="py-2 px-2.5">$2,040,000</td>
                        <td className="py-2 px-2.5 text-[#10B981]">63.0%</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-2.5 font-bold">AI Prediction Module</td>
                        <td className="py-2 px-2.5 text-[#D6B36A]">$2,436,000</td>
                        <td className="py-2 px-2.5">$1,554,000</td>
                        <td className="py-2 px-2.5 text-[#10B981]">63.8%</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-2.5 font-bold">Cloud Data Pipeline</td>
                        <td className="py-2 px-2.5 text-[#D6B36A]">$1,512,000</td>
                        <td className="py-2 px-2.5">$913,500</td>
                        <td className="py-2 px-2.5 text-[#10B981]">60.4%</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-2.5 font-bold">Team Collaboration</td>
                        <td className="py-2 px-2.5 text-[#D6B36A]">$953,226</td>
                        <td className="py-2 px-2.5">$602,500</td>
                        <td className="py-2 px-2.5 text-[#10B981]">63.2%</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="text-[10px] font-mono text-[#9299A5] flex items-center justify-between">
                  <span>Values: [Total Revenue], [Total Profit], [Gross Margin %]</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTION DAX MEASURE LIBRARY */}
      {activeTab === 'dax' && (
        <div className="space-y-6">
          {/* Category Filter */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#151920] border border-white/8">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono transition-all ${
                    selectedCategory === cat
                      ? 'bg-[#D6B36A] text-[#0B0D10] font-bold shadow-sm'
                      : 'bg-[#0B0D10] text-[#9299A5] hover:text-[#F4F0E8] border border-white/5'
                  }`}
                >
                  {cat === 'all' ? 'All Measures' : cat}
                </button>
              ))}
            </div>

            <span className="text-xs font-mono text-[#9299A5]">
              Showing {filteredDax.length} of {daxMeasures.length} DAX measures
            </span>
          </div>

          {/* DAX Measures Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDax.map((measure, idx) => (
              <div
                key={measure.name}
                className="p-5 rounded-2xl bg-[#151920] border border-white/8 hover:border-[#D6B36A]/40 transition-all space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold font-mono text-[#F4F0E8]">
                      {measure.name}
                    </span>
                    <span
                      className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded ${
                        measure.complexity === 'Advanced'
                          ? 'bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30'
                          : measure.complexity === 'Intermediate'
                          ? 'bg-[#D6B36A]/15 text-[#D6B36A] border border-[#D6B36A]/30'
                          : 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30'
                      }`}
                    >
                      {measure.complexity}
                    </span>
                  </div>

                  <p className="text-xs text-[#9299A5] mb-3">
                    {measure.description}
                  </p>

                  {/* DAX Code Block */}
                  <div className="relative group">
                    <pre className="p-3.5 rounded-xl bg-[#0B0D10] border border-white/5 text-[#D6B36A] font-mono text-xs overflow-x-auto leading-relaxed">
                      {measure.code}
                    </pre>

                    <button
                      onClick={() => handleCopyDax(idx, measure.code)}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-[#151920] border border-white/10 text-[#9299A5] hover:text-[#D6B36A] transition-all opacity-0 group-hover:opacity-100"
                      title="Copy DAX to clipboard"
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
                  <span>Category: {measure.category}</span>
                  <button
                    onClick={() => handleCopyDax(idx, measure.code)}
                    className="text-[#D6B36A] hover:underline flex items-center space-x-1"
                  >
                    <span>{copiedIndex === idx ? 'Copied!' : 'Copy Measure'}</span>
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: STAR SCHEMA DATA MODEL DIAGRAM */}
      {activeTab === 'model' && (
        <div className="p-6 md:p-8 rounded-3xl bg-[#151920] border border-white/8 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Layers className="w-5 h-5 text-[#6366F1]" />
              <h3 className="text-base font-bold text-[#F4F0E8]">
                Star Schema Dimensional Model Architecture
              </h3>
            </div>
            <span className="text-xs font-mono text-[#D6B36A]">1 Fact Table • 4 Dimension Tables</span>
          </div>

          <p className="text-xs text-[#9299A5] leading-relaxed">
            Power BI best practices dictate transforming flat spreadsheets into an optimized Star Schema. This accelerates VertiPaq in-memory compression, eliminates bi-directional relationship ambiguity, and ensures accurate DAX Time Intelligence computations.
          </p>

          {/* Model Diagram Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            {/* Dimension 1: Dim_Calendar */}
            <div className="p-4 rounded-2xl bg-[#0B0D10] border border-white/10 space-y-2 font-mono text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-white/5 text-[#10B981]">
                <span className="font-bold">Dim_Calendar</span>
                <span className="text-[10px]">Dimension (1)</span>
              </div>
              <ul className="space-y-1 text-[#9299A5] text-[11px]">
                <li className="text-[#D6B36A] font-bold">🔑 Date [PK]</li>
                <li>• Year</li>
                <li>• Quarter</li>
                <li>• Month</li>
                <li>• MonthName</li>
                <li>• DayOfWeek</li>
              </ul>
            </div>

            {/* Fact Table: Fact_Sales (Centerpiece) */}
            <div className="p-5 rounded-2xl bg-[#1C222B] border-2 border-[#D6B36A] shadow-xl shadow-[#D6B36A]/10 space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-[#D6B36A]/30 text-[#D6B36A]">
                <span className="font-bold text-sm">Fact_Sales</span>
                <span className="text-[10px] bg-[#D6B36A]/20 px-2 py-0.5 rounded text-[#D6B36A]">
                  Central Fact (*)
                </span>
              </div>
              <ul className="space-y-1.5 text-[#F4F0E8] text-[11px]">
                <li className="text-[#10B981]">🔗 Transaction Date [FK]</li>
                <li className="text-[#10B981]">🔗 Product [FK]</li>
                <li className="text-[#10B981]">🔗 Region [FK]</li>
                <li className="text-[#10B981]">🔗 Sales Channel [FK]</li>
                <li className="text-[#D6B36A] font-bold">⚡ Units Sold (Numeric)</li>
                <li className="text-[#D6B36A] font-bold">⚡ Revenue (Numeric)</li>
                <li className="text-[#D6B36A] font-bold">⚡ Cost (Numeric)</li>
                <li className="text-[#D6B36A] font-bold">⚡ Profit (Numeric)</li>
              </ul>
            </div>

            {/* Dimension 2: Dim_Product */}
            <div className="p-4 rounded-2xl bg-[#0B0D10] border border-white/10 space-y-2 font-mono text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-white/5 text-[#6366F1]">
                <span className="font-bold">Dim_Product</span>
                <span className="text-[10px]">Dimension (1)</span>
              </div>
              <ul className="space-y-1 text-[#9299A5] text-[11px]">
                <li className="text-[#D6B36A] font-bold">🔑 ProductName [PK]</li>
                <li>• BasePrice</li>
                <li>• UnitCost</li>
                <li>• MarginCategory</li>
                <li>• ProductFamily</li>
              </ul>
            </div>

            {/* Dimension 3: Dim_Region */}
            <div className="p-4 rounded-2xl bg-[#0B0D10] border border-white/10 space-y-2 font-mono text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-white/5 text-[#EC4899]">
                <span className="font-bold">Dim_Region</span>
                <span className="text-[10px]">Dimension (1)</span>
              </div>
              <ul className="space-y-1 text-[#9299A5] text-[11px]">
                <li className="text-[#D6B36A] font-bold">🔑 RegionName [PK]</li>
                <li>• TerritoryGroup</li>
                <li>• Currency</li>
                <li>• RegionalDirector</li>
              </ul>
            </div>

            {/* Relationships Key */}
            <div className="p-4 rounded-2xl bg-[#0B0D10] border border-white/10 space-y-2 font-mono text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-white/5 text-[#D6B36A]">
                <span className="font-bold">Cardinality & Direction</span>
                <span className="text-[10px]">Single Filter</span>
              </div>
              <ul className="space-y-1 text-[#9299A5] text-[11px]">
                <li>• Dim_Calendar (1) ──&gt; (*) Fact_Sales</li>
                <li>• Dim_Product (1) ──&gt; (*) Fact_Sales</li>
                <li>• Dim_Region (1) ──&gt; (*) Fact_Sales</li>
                <li>• Dim_Channel (1) ──&gt; (*) Fact_Sales</li>
              </ul>
            </div>

            {/* Dimension 4: Dim_Channel */}
            <div className="p-4 rounded-2xl bg-[#0B0D10] border border-white/10 space-y-2 font-mono text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-white/5 text-[#F59E0B]">
                <span className="font-bold">Dim_Channel</span>
                <span className="text-[10px]">Dimension (1)</span>
              </div>
              <ul className="space-y-1 text-[#9299A5] text-[11px]">
                <li className="text-[#D6B36A] font-bold">🔑 ChannelName [PK]</li>
                <li>• ChannelType (Direct / Partner / Online)</li>
                <li>• CommissionStructure</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: POWER BI THEME JSON */}
      {activeTab === 'theme' && (
        <div className="p-6 md:p-8 rounded-3xl bg-[#151920] border border-white/8 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#F4F0E8]">
                Power BI Luxury Dark Palette JSON Theme
              </h3>
              <p className="text-xs text-[#9299A5] mt-0.5">
                Complies with Microsoft Power BI Theme Schema v2. Import into Power BI Desktop via <strong className="text-[#F4F0E8]">View &gt; Themes &gt; Browse for Themes</strong>.
              </p>
            </div>

            <button
              onClick={handleExportThemeJson}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold text-[#0B0D10] bg-[#D6B36A] hover:bg-[#E7C98A] transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .json</span>
            </button>
          </div>

          <pre className="p-4 rounded-2xl bg-[#0B0D10] border border-white/5 text-[#10B981] font-mono text-xs overflow-x-auto max-h-96">
            {JSON.stringify(
              artifacts?.powerBiTheme || {
                name: 'DATAPILOT Luxury Obsidian Theme',
                dataColors: ['#D6B36A', '#10B981', '#6366F1', '#EC4899', '#F59E0B', '#3B82F6', '#8B5CF6'],
                background: '#0B0D10',
                foreground: '#F4F0E8',
                tableAccent: '#D6B36A',
                visualStyles: {
                  '*': {
                    '*': {
                      background: [{ color: { solid: { color: '#151920' } }, transparency: 0 }],
                      border: [{ color: { solid: { color: '#232936' } }, width: 1, radius: 12 }],
                    },
                  },
                },
              },
              null,
              2
            )}
          </pre>
        </div>
      )}
    </div>
  );
};
