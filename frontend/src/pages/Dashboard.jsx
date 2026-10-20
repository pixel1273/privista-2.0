import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Database,
  Shield,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  MinusCircle,
  ArrowUpRight,
  ArrowRight,
  Search,
  Plus
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { api, mockSummary, mockCharts, mockInventory, mockEvidenceGaps } from '../services/api';
import MetadataModal from '../components/common/MetadataModal';

export default function Dashboard() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(mockSummary);
  const [charts, setCharts] = useState(mockCharts);
  const [inventory, setInventory] = useState(mockInventory);
  const [evidenceGaps, setEvidenceGaps] = useState(mockEvidenceGaps);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedField, setSelectedField] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const location = useLocation();

  useEffect(() => {
    async function loadData() {
      try {
        const [sumData, chartData, invData, gapsData] = await Promise.all([
          api.getSummary(),
          api.getCharts(),
          api.getInventory(),
          api.getEvidenceGaps()
        ]);
        setSummary(sumData || mockSummary);
        setCharts(chartData || mockCharts);
        setInventory(invData || mockInventory);
        setEvidenceGaps(gapsData || mockEvidenceGaps);
      } catch (err) {
        console.warn('Backend offline, using mock datasets:', err);
      }
    }
    loadData();
  // Re-fetch every time the user navigates to this page (including post-scan)
  }, [location.key]);

  const handleOpenEdit = (item) => {
    setSelectedField(item);
    setIsModalOpen(true);
  };

  const handleSaveMetadata = async (updatedItem) => {
    try {
      const isGapResolution = Boolean(updatedItem.gapId);

      if (isGapResolution) {
        // came from a gap card → resolve the gap on the backend
        await api.resolveGap(updatedItem.gapId, {
          field: updatedItem.field,
          source: updatedItem.source,
          purpose: updatedItem.purpose,
          retention: updatedItem.retention,
          sensitivity: updatedItem.sensitivity,
          encryption: updatedItem.encryption,
          department: updatedItem.department,
        });

        // remove the gap by id (not by field — two gaps can share a field name)
        setEvidenceGaps(prev => prev.filter(g => g.id !== updatedItem.gapId));

        // bump KPIs by one
        setSummary(prev => ({
          ...prev,
          metadata_matched: prev.metadata_matched + 1,
          evidence_gaps: Math.max(0, prev.evidence_gaps - 1),
        }));
      } else {
        // came from a table row → update inventory
        const saved = await api.updateInventory(updatedItem.id, {
          purpose: updatedItem.purpose,
          retention: updatedItem.retention,
          sensitivity: updatedItem.sensitivity,
          encryption: updatedItem.encryption,
          department: updatedItem.department,
          status: updatedItem.status,
        });
        setInventory(prev => prev.map(i =>
          i.id === saved.id ? { ...i, ...saved } : i
        ));
      }
    } catch (err) {
      alert('Failed to save metadata: ' + (err.response?.data?.detail ?? err.message));
      throw err; // keeps the modal open on error
    }
  };

  const filteredInventory = inventory.filter(item =>
    item.field.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.class.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.source.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Privacy & Discovery Dashboard</h1>
            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              Live Monitor
            </span>
          </div>
          <p className="text-slate-500 text-sm mt-0.5">
            Continuous PII discovery, evidence linkage, and inventory documentation coverage.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden md:block">
            <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider block">Last Automated Audit</span>
            <span className="text-xs font-semibold text-slate-700">{summary.last_scan_date}</span>
          </div>

          <button
            onClick={() => navigate('/scan')}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-xs hover:shadow transition-all cursor-pointer"
          >
            <Plus size={16} className="stroke-[2.5]" />
            <span>Start New Scan</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row (White, Blue, Grey) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Sources */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 card-shadow card-hover">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Sources</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Database size={18} />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{summary.total_sources}</div>
          <p className="text-xs text-slate-500 mt-1 truncate" title={summary.total_sources_sub}>
            {summary.total_sources_sub}
          </p>
        </div>

        {/* PII Fields Found */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 card-shadow card-hover">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">PII Fields Found</span>
            <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
              <Shield size={18} />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{summary.pii_fields}</div>
          <p className="text-xs text-blue-600 font-medium mt-1 flex items-center gap-1">
            <ArrowUpRight size={14} />
            {summary.pii_change}
          </p>
        </div>

        {/* Metadata Matched */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 card-shadow card-hover">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Metadata Linked</span>
            <div className="p-2 bg-slate-100 text-slate-700 rounded-lg">
              <ShieldCheck size={18} />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{summary.metadata_matched}</div>
          <div className="mt-2 flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 rounded-full" style={{ width: summary.metadata_percentage }}></div>
            </div>
            <span className="text-[11px] font-semibold text-slate-600">{summary.metadata_percentage}</span>
          </div>
        </div>

        {/* Evidence Gaps */}
        <div
          onClick={() => navigate('/gaps')}
          className="bg-white p-5 rounded-xl border border-slate-200 card-shadow card-hover cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Evidence Gaps</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg group-hover:bg-amber-100 transition-colors">
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{summary.evidence_gaps}</div>
          <p className="text-xs text-amber-600 font-medium mt-1 flex items-center justify-between">
            <span>{summary.gap_percentage} need review</span>
            <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
          </p>
        </div>

        {/* Evidence Coverage */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 card-shadow card-hover">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Evidence Coverage</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{summary.compliance_status}</div>
          <p className="text-xs text-slate-500 mt-1 truncate">
            {summary.compliance_sub}
          </p>
        </div>
      </div>

      {/* Visual Analytics Row: Charts (White, Blue, Grey) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* PII by Data Class */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 card-shadow">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-base font-bold text-slate-900">PII by Data Class</h2>
            <span className="text-xs text-slate-400 font-mono">342 Total</span>
          </div>
          <p className="text-xs text-slate-500 mb-4">Distribution across detected sensitivity domains</p>

          <div className="h-56 flex items-center">
            <ResponsiveContainer width="52%" height="100%">
              <PieChart>
                <Pie
                  data={charts.pii_by_class}
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="#ffffff"
                  strokeWidth={2}
                >
                  {charts.pii_by_class.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value} fields`, name]}
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="w-[48%] pl-2 space-y-2">
              {charts.pii_by_class.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: item.color }}></span>
                    <span className="text-slate-600 truncate">{item.name}</span>
                  </div>
                  <span className="font-semibold text-slate-800 ml-1">{item.percentage}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Findings Trend Over Time */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 card-shadow lg:col-span-2">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">7-Day Discovery & Gap Velocity</h2>
              <span className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium">Daily Scans</span>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                PII Fields Found
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
                Evidence Gaps
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-500 mb-4">Tracking continuous discovery growth versus remediation velocity</p>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '12px' }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  name="PII Discovered"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#2563eb' }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="gaps"
                  name="Unresolved Gaps"
                  stroke="#94a3b8"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 3, fill: '#94a3b8' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Discovered Evidence Inventory Table */}
      <div className="bg-white rounded-xl border border-slate-200 card-shadow overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">Evidence Inventory</h2>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {inventory.length} Records
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Discovered PII fields mapped to storage tables, processing purposes, and retention limits.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input
                type="text"
                placeholder="Filter by field, class, or source..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs w-60 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={() => navigate('/inventory')}
              className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-3">Field Name</th>
                <th className="px-6 py-3">Data Class</th>
                <th className="px-6 py-3">Source Store</th>
                <th className="px-6 py-3">Declared Purpose</th>
                <th className="px-6 py-3">Retention Period</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInventory.slice(0, 6).map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-mono font-medium text-slate-900">
                    <span className="text-blue-700 bg-blue-50 px-2 py-0.5 rounded font-bold border border-blue-100">
                      {row.field}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-slate-600 font-medium">
                    {row.class}
                  </td>
                  <td className="px-6 py-3.5 text-slate-500 font-mono text-[11px]">
                    <div className="flex items-center gap-1.5">
                      <Database size={13} className="text-slate-400 shrink-0" />
                      <span className="truncate max-w-[200px]" title={row.source}>{row.source}</span>
                    </div>
                  </td>
                  <td className="px-6 py-3.5 text-slate-700 max-w-[220px] truncate" title={row.purpose}>
                    {row.purpose}
                  </td>
                  <td className="px-6 py-3.5 text-slate-600">
                    {row.retention}
                  </td>
                  <td className="px-6 py-3.5">
                    {row.status === 'Matched' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 size={12} />
                        Matched
                      </span>
                    ) : row.status === 'Non-PII' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-50 text-slate-600 border border-slate-200">
                        <MinusCircle size={12} />
                        Non-PII
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                        <AlertTriangle size={12} />
                        Evidence Gap
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <button
                      onClick={() => handleOpenEdit(row)}
                      className="px-2.5 py-1 text-xs font-semibold text-blue-700 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
                    >
                      {row.status === 'Matched' ? 'Edit Details' : row.status === 'Non-PII' ? 'View' : 'Resolve Gap'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Row: Evidence Gaps Alert Box & Model Evaluation Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Evidence Gaps Remediation Box */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 card-shadow">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">Urgent Evidence Gaps</h2>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                {evidenceGaps.length} Items
              </span>
            </div>
            <button
              onClick={() => navigate('/gaps')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
            >
              <span>Manage All</span>
              <ArrowRight size={13} />
            </button>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Discovered PII lacking documented technical evidence for processing purpose or retention metadata.
          </p>

          <div className="space-y-3">
            {evidenceGaps.slice(0, 3).map((gap) => (
              <div
                key={gap.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-blue-200 transition-all flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900 text-xs">{gap.field}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${gap.severity === 'Critical' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                      {gap.severity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{gap.recommendation}</p>
                </div>

                <button
                  onClick={() => handleOpenEdit({
                    gapId: gap.id,
                    field: gap.field,
                    source: gap.source,
                    purpose: 'Unspecified',
                    retention: 'Undefined'
                  })}
                  className="shrink-0 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-2xs transition-all cursor-pointer"
                >
                  + Add Metadata
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Detection Engine Evaluation Benchmark */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 card-shadow">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">Model Evaluation Metrics</h2>
              <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                12,500 Test Samples
              </span>
            </div>
            <button
              onClick={() => navigate('/evaluation')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
            >
              <span>Full Benchmark</span>
              <ArrowRight size={13} />
            </button>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Detection accuracy evaluated against ground-truth labelled personal data benchmarks.
          </p>

          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-center">
              <span className="text-[11px] font-semibold uppercase text-slate-400">Precision</span>
              <p className="text-xl font-extrabold text-slate-900 mt-0.5">93.8%</p>
              <span className="text-[10px] text-blue-600 font-semibold">↑ +1.6%</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-center">
              <span className="text-[11px] font-semibold uppercase text-slate-400">Recall</span>
              <p className="text-xl font-extrabold text-slate-900 mt-0.5">91.2%</p>
              <span className="text-[10px] text-blue-600 font-semibold">↑ +2.1%</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-center">
              <span className="text-[11px] font-semibold uppercase text-slate-400">F1 Score</span>
              <p className="text-xl font-extrabold text-slate-900 mt-0.5">92.5%</p>
              <span className="text-[10px] text-blue-600 font-semibold">↑ +1.8%</span>
            </div>
          </div>

          <div className="h-28">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { name: 'Name', precision: 94.1, recall: 91.8 },
                  { name: 'Email ID', precision: 96.5, recall: 94.2 },
                  { name: 'Phone Number', precision: 95.8, recall: 92.0 },
                  { name: 'Financial Data', precision: 93.4, recall: 89.5 },
                  { name: 'Government ID', precision: 89.2, recall: 88.5 },
                ]}
                margin={{ top: 0, right: 0, left: -25, bottom: 0 }}
              >
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis domain={[80, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '11px' }}
                />
                <Bar dataKey="precision" name="Precision %" fill="#2563eb" radius={[3, 3, 0, 0]} />
                <Bar dataKey="recall" name="Recall %" fill="#94a3b8" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Metadata Edit Modal */}
      <MetadataModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        item={selectedField}
        onSave={handleSaveMetadata}
      />
    </div>
  );
}