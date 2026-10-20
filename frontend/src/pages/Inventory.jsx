import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  Database, 
  Search, 
  Download, 
  CheckCircle2,
  MinusCircle, 
  AlertTriangle, 
  Edit3,
  Trash2,
  Loader2,
  Check
} from 'lucide-react';
import { api, mockInventory } from '../services/api';
import MetadataModal from '../components/common/MetadataModal';
import DeleteConfirmModal from '../components/common/DeleteConfirmModal';

export default function Inventory() {
  const [inventory, setInventory] = useState(mockInventory);
  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedSensitivity, setSelectedSensitivity] = useState('All');
  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const location = useLocation();

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getInventory();
        setInventory(data || mockInventory);
      } catch (err) {
        console.warn('Backend unavailable, using mock:', err);
      }
    }
    load();
  // Re-fetch every time the user navigates here (including post-scan)
  }, [location.key]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleEdit = (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleSave = async (updated) => {
    try {
      const saved = await api.updateInventory(updated.id, {
        field:       updated.field,
        class:       updated.class,
        source:      updated.source,
        purpose:     updated.purpose,
        retention:   updated.retention,
        sensitivity: updated.sensitivity,
        encryption:  updated.encryption,
        department:  updated.department,
        status:      updated.status,
      });
      setInventory(prev => {
        const exists = prev.some(i => i.id === saved.id);
        if (exists) {
          return prev.map(i => (i.id === saved.id ? { ...i, ...saved } : i));
        }
        return [...prev, saved];
      });
      showToast(`Metadata saved for "${saved.field}"`);
    } catch (err) {
      alert('Failed to save metadata: ' + (err.response?.data?.detail ?? err.message));
      throw err; 
    }
  };

  const promptDelete = (item) => {
    const isNonPii = (
      item.status === 'Non-PII' ||
      item.class === 'Non-PII' ||
      item.sensitivity === 'None' ||
      item.pii_type === 'NONE'
    );
    if (!isNonPii) {
      alert('Forbidden: Only Non-PII items can be deleted from the evidence inventory.');
      return;
    }
    setItemToDelete(item);
  };

  const handleConfirmDelete = async (item) => {
    setIsDeleting(true);
    try {
      await api.deleteInventory(item.id);
      setInventory(prev => prev.filter(i => i.id !== item.id));
      setItemToDelete(null);
      showToast(`Non-PII field "${item.field}" was deleted from inventory.`);
    } catch (err) {
      alert('Failed to delete item: ' + (err.response?.data?.detail ?? err.message));
    } finally {
      setIsDeleting(false);
    }
  };

  const filtered = inventory.filter(item => {
    const matchesSearch = item.field.toLowerCase().includes(search.toLowerCase()) ||
                          item.source.toLowerCase().includes(search.toLowerCase()) ||
                          item.purpose.toLowerCase().includes(search.toLowerCase());
    const matchesClass = selectedClass === 'All' || item.class === selectedClass;
    const matchesStatus = selectedStatus === 'All' || item.status === selectedStatus;
    const matchesSens = selectedSensitivity === 'All' || item.sensitivity === selectedSensitivity;
    return matchesSearch && matchesClass && matchesStatus && matchesSens;
  });

  const exportCSV = () => {
    const headers = ['Field', 'Data Class', 'Source', 'Purpose', 'Retention', 'Sensitivity', 'Status'];
    const rows = filtered.map(i => [
      i.field,
      i.class,
      `"${i.source}"`,
      `"${i.purpose}"`,
      `"${i.retention}"`,
      i.sensitivity,
      i.status
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `privista_evidence_inventory_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2.5 text-xs font-semibold border border-slate-700 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Check size={13} />
          </div>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Evidence Inventory</h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              {filtered.length} of {inventory.length} Records
            </span>
          </div>
          <p className="text-slate-500 text-sm mt-0.5">
            Complete registry of discovered personal data assets with documented purpose, retention, and non-PII classification.
          </p>
        </div>

        <button 
          onClick={exportCSV}
          className="flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
        >
          <Download size={14} />
          <span>Export Inventory CSV</span>
        </button>
      </div>

      {/* Filter and Search Bar (White & Grey) */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 card-shadow flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
          <input 
            type="text"
            placeholder="Search fields, sources, purposes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white"
          />
        </div>

        {/* Data Class Filter */}
        <select 
          value={selectedClass} 
          onChange={(e) => setSelectedClass(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="All">All Data Classes</option>
          <option value="Name">Name</option>
          <option value="Email ID">Email ID</option>
          <option value="Phone Number">Phone Number</option>
          <option value="Financial Data">Financial Data</option>
          <option value="Government ID">Government ID</option>
          <option value="Non-PII">Non-PII</option>
        </select>

        {/* Status Filter */}
        <select 
          value={selectedStatus} 
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="All">All Statuses</option>
          <option value="Matched">Matched</option>
          <option value="Non-PII">Non-PII</option>
          <option value="Evidence Gap">Evidence Gap</option>
        </select>

        {/* Sensitivity Filter */}
        <select 
          value={selectedSensitivity} 
          onChange={(e) => setSelectedSensitivity(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="All">All Sensitivities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="None">None</option>
          <option value="Low">Low</option>
        </select>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-xl border border-slate-200 card-shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">Field Name</th>
                <th className="px-6 py-3.5">Classification</th>
                <th className="px-6 py-3.5">Storage Location</th>
                <th className="px-6 py-3.5">Processing Purpose</th>
                <th className="px-6 py-3.5">Retention Schedule</th>
                <th className="px-6 py-3.5">Encryption</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => {
                const isNonPii = (
                  item.status === 'Non-PII' ||
                  item.class === 'Non-PII' ||
                  item.sensitivity === 'None' ||
                  item.pii_type === 'NONE'
                );

                return (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-3.5 font-mono font-medium text-slate-900">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-blue-700 bg-blue-50/80 px-2 py-0.5 rounded border border-blue-100">
                          {item.field}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-3.5">
                      <span className="text-slate-700 font-medium block">{item.class}</span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded inline-block mt-0.5 ${
                        item.sensitivity === 'Critical' ? 'bg-red-50 text-red-700 border border-red-200' :
                        item.sensitivity === 'High' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        item.sensitivity === 'None' ? 'bg-slate-50 text-slate-500 border border-slate-200' :
                        'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}>
                        {item.sensitivity === 'None' ? 'Non-PII' : `${item.sensitivity} Tier`}
                      </span>
                    </td>

                    <td className="px-6 py-3.5 font-mono text-[11px] text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Database size={13} className="text-slate-400 shrink-0" />
                        <span className="truncate max-w-[200px]" title={item.source}>{item.source}</span>
                      </div>
                    </td>

                    <td className="px-6 py-3.5 text-slate-700 max-w-[200px]">
                      <span className="truncate block" title={item.purpose}>
                        {item.purpose}
                      </span>
                    </td>

                    <td className="px-6 py-3.5 text-slate-600">
                      {item.retention}
                    </td>

                    <td className="px-6 py-3.5 text-slate-500 font-mono text-[11px]">
                      {item.encryption || 'Standard SSE'}
                    </td>

                    <td className="px-6 py-3.5">
                      {item.status === 'Matched' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 size={12} />
                          Matched
                        </span>
                      ) : item.status === 'Non-PII' ? (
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
                      <div className="flex items-center justify-end gap-1.5">
                        <button 
                          onClick={() => handleEdit(item)}
                          className="px-2.5 py-1 text-xs font-semibold text-blue-700 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors cursor-pointer inline-flex items-center gap-1"
                        >
                          <Edit3 size={13} />
                          <span>{item.status === 'Matched' ? 'Edit' : item.status === 'Non-PII' ? 'View' : 'Fix Gap'}</span>
                        </button>

                        {/* Delete button exclusively for Non-PII items */}
                        {isNonPii && (
                          <button
                            onClick={() => promptDelete(item)}
                            className="px-2 py-1 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200/60 hover:border-rose-300 rounded-md transition-colors cursor-pointer inline-flex items-center gap-1"
                            title="Delete this Non-PII field from inventory"
                          >
                            <Trash2 size={13} />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Metadata Modal */}
      <MetadataModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        item={selectedItem}
        onSave={handleSave}
      />

      {/* Custom Designed Delete Confirmation Dialog */}
      <DeleteConfirmModal
        isOpen={!!itemToDelete}
        item={itemToDelete}
        isDeleting={isDeleting}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
