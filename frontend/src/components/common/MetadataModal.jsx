import { useState } from 'react';
import { X, ShieldCheck, Check, AlertCircle } from 'lucide-react';

function ModalForm({ item, onClose, onSave }) {
   const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    purpose: item.purpose !== 'Unspecified' ? (item.purpose || '') : '',
    retention: item.retention !== 'Undefined' ? (item.retention || '') : '',
    department: item.department || 'Compliance & Risk',
    sensitivity: item.sensitivity || 'High',
    encryption: item.encryption || 'AES-256 GCM',    
  });

    const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        ...item,
        purpose: formData.purpose || 'Documented in Governance Charter',
        retention: formData.retention || '3 Years statutory',
        department: formData.department,
        sensitivity: formData.sensitivity,
        encryption: formData.encryption,
        status: 'Matched'
      });
      onClose();
    } catch (err) {
      
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-150">
      {/* Header */}
      <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-blue-100 text-blue-700">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-base">Assign Purpose &amp; Retention Metadata</h3>
            <p className="text-xs text-slate-500 font-mono">Field: <span className="text-blue-700 font-semibold">{item.field}</span></p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      {/* Form Body */}
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3 text-xs text-blue-900 flex items-start gap-2.5">
          <AlertCircle size={16} className="text-blue-600 shrink-0 mt-0.5" />
          <p>
            To complete the evidence record, each discovered personal data item should have a documented processing purpose, retention period, and assigned owner.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Source Location
          </label>
          <input 
            type="text" 
            value={item.source || ''} 
            disabled 
            className="w-full text-xs bg-slate-100 border border-slate-200 rounded-lg p-2.5 text-slate-500 font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Documented Processing Purpose *
          </label>
          <input 
            type="text" 
            required
            placeholder="e.g. Identity Verification (KYC), Billing Settlement, Underwriting" 
            value={formData.purpose} 
            onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
            className="w-full text-sm bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Retention Schedule *
            </label>
            <input 
              type="text" 
              required
              placeholder="e.g. 5 Years statutory, 30 Days rolling" 
              value={formData.retention} 
              onChange={(e) => setFormData({ ...formData, retention: e.target.value })}
              className="w-full text-sm bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Sensitivity Tier
            </label>
            <select
              value={formData.sensitivity}
              onChange={(e) => setFormData({ ...formData, sensitivity: e.target.value })}
              className="w-full text-sm bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              <option value="Critical">Critical (Gov ID / Biometric)</option>
              <option value="High">High (Financial / Medical)</option>
              <option value="Medium">Medium (Contact Info)</option>
              <option value="Low">Low (Public / Pseudonymous)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Encryption Standard
            </label>
            <select
              value={formData.encryption}
              onChange={(e) => setFormData({ ...formData, encryption: e.target.value })}
              className="w-full text-sm bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              <option value="AES-256 GCM">AES-256 GCM</option>
              <option value="Tokenized Vault">Tokenized PCI Vault</option>
              <option value="SHA-256 Hash">SHA-256 Salted Hash</option>
              <option value="Client-side Encrypted">Client-side KMS</option>
              <option value="Plaintext (Pending Fix)">Plaintext (Flag for Remediation)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Custody Owner
            </label>
            <input 
              type="text" 
              value={formData.department} 
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className="w-full text-sm bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
                   <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold shadow-xs hover:shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Check size={16} />
            {saving ? 'Saving…' : 'Save & Certify Field'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function MetadataModal({ isOpen, onClose, item, onSave }) {
  if (!isOpen || !item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <ModalForm 
        key={item.id || item.field} 
        item={item} 
        onClose={onClose} 
        onSave={onSave} 
      />
    </div>
  );
}
