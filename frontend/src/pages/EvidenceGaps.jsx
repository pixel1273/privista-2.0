import { useState, useEffect } from 'react';
import { 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  Database, 
  PlusCircle
} from 'lucide-react';
import { api, mockEvidenceGaps } from '../services/api';
import MetadataModal from '../components/common/MetadataModal';

export default function EvidenceGaps() {
  const [gaps, setGaps] = useState(mockEvidenceGaps);
  const [selectedGap, setSelectedGap] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getEvidenceGaps();
        setGaps(data || mockEvidenceGaps);
      } catch (err) {
        console.warn('Backend unavailable, using mock:', err);
      }
    }
    load();
  }, []);

  const handleResolve = (gap) => {
    setSelectedGap({
      id: gap.id,
      field: gap.field,
      source: gap.source,
      class: gap.class,
      purpose: '',
      retention: '',
      sensitivity: gap.severity === 'Critical' ? 'Critical' : 'High'
    });
    setIsModalOpen(true);
  };

    const handleSaveRemediation = async (item) => {
    const gapId = selectedGap?.id;
    if (!gapId) return;

    try {
      await api.resolveGap(gapId, {
        field:       item.field,
        source:      item.source,
        purpose:     item.purpose,
        retention:   item.retention,
        sensitivity: item.sensitivity,
        encryption:  item.encryption,
        department:  item.department,
      });

      setGaps(prev => prev.filter(g => g.id !== gapId));
    } catch (err) {
      alert('Failed to resolve gap: ' + (err.response?.data?.detail ?? err.message));
      throw err;
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Evidence Gaps Remediation</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
              {gaps.length} Unresolved Gaps
            </span>
          </div>
          <p className="text-slate-500 text-sm mt-0.5">
            Discovered personal data items that lack documented purpose, retention, or owner metadata.
          </p>
        </div>
      </div>

      {/* Overview Cards (White, Blue, Grey) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 card-shadow flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-red-50 text-red-600">
            <ShieldAlert size={20} />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Critical Gaps</span>
            <p className="text-xl font-extrabold text-slate-900">
              {gaps.filter(g => g.severity === 'Critical').length} Items
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 card-shadow flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600">
            <AlertTriangle size={20} />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">High Severity</span>
            <p className="text-xl font-extrabold text-slate-900">
              {gaps.filter(g => g.severity === 'High').length} Items
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 card-shadow flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Automated Resolution</span>
            <p className="text-xl font-extrabold text-slate-900">Supported</p>
          </div>
        </div>
      </div>

      {/* Gap Remediation Cards List */}
      <div className="space-y-4">
        {gaps.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 size={24} />
            </div>
            <h3 className="text-base font-bold text-slate-900">Zero Evidence Gaps!</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
              All discovered personal data elements have declared purposes, statutory retention limits, and assigned custody owners.
            </p>
          </div>
        ) : (
          gaps.map((gap) => (
            <div 
              key={gap.id}
              className="bg-white rounded-xl border border-slate-200 card-shadow p-5 hover:border-blue-300 transition-all space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono font-bold text-sm text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded border border-slate-200">
                      {gap.field}
                    </span>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      gap.severity === 'Critical' 
                        ? 'bg-red-50 text-red-700 border border-red-200' 
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {gap.severity} Risk
                    </span>
                    <span className="text-xs text-slate-500 font-medium">{gap.class}</span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500 font-mono pt-1">
                    <Database size={13} className="text-slate-400" />
                    <span>{gap.source}</span>
                  </div>
                </div>

                <button 
                  onClick={() => handleResolve(gap)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs hover:shadow transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <PlusCircle size={15} />
                  <span>Assign Metadata & Resolve</span>
                </button>
              </div>

              {/* Technical Evidence & Missing Checklist Attributes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs border-t border-slate-100">
                <div className="bg-slate-50 rounded-lg p-3 border border-slate-200/80">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Missing Evidence Detail
                  </span>
                  <p className="font-semibold text-slate-800">{gap.gapReason}</p>
                  <p className="text-slate-500 text-[11px] mt-0.5">{gap.recommendation}</p>
                </div>

                <div className="bg-slate-50 rounded-lg p-3 border border-slate-200/80">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Missing Checklist Attributes
                  </span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {(gap.missingAttributes || []).map((attr, idx) => (
                      <span key={idx} className="bg-white text-slate-700 border border-slate-200 px-2 py-0.5 rounded text-[11px] font-medium">
                        ✗ {attr}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <MetadataModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        item={selectedGap}
        onSave={handleSaveRemediation}
      />
    </div>
  );
}
