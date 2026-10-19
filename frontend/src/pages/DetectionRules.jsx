import { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Search, 
  Plus, 
  X, 
  Play, 
  Zap
} from 'lucide-react';
import { api, mockRules } from '../services/api';

export default function DetectionRules() {
  const [rules, setRules] = useState(mockRules);
  const [search, setSearch] = useState('');
  const [testText, setTestText] = useState('Customer KYC Record: Name: John Doe, Aadhaar: 3412 8921 5432, PAN: ABCDE1234F, Phone: +919876543210');
  const [testResults, setTestResults] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newRule, setNewRule] = useState({
    name: '',
    identifier: '',
    category: 'Government ID',
    pattern: '',
    confidenceThreshold: 90,
    complianceRef: 'DPDP Act 2023'
  });

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getRules();
        setRules(data || mockRules);
      } catch (err) {
        console.warn('Backend offline, using mock rules:', err);
      }
    }
    load();
  }, []);

  // Run live rule test
    const runLiveTest = async () => {
    try {
      // In mock mode: run regex locally against the current rules
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const results = [];
        rules.filter(r => r.enabled).forEach(rule => {
          try {
            // strip ^ and $ so patterns match inside a larger string
            const pattern = rule.pattern.replace(/^\^/, '').replace(/\$$/, '');
            const rx = new RegExp(pattern, 'g');
            const matches = testText.match(rx);
            if (matches?.length) {
              results.push({
                ruleName:   rule.name,
                identifier: rule.identifier,
                matches,
                confidence: rule.confidenceThreshold,
                category:   rule.category,
              });
            }
          } catch {
            // invalid regex — skip this rule
          }
        });
        setTestResults(results);
        return;
      }

      // Real backend
      const results = await api.testRules(testText);
      setTestResults(results);
    } catch (err) {
      alert('Test failed: ' + (err.response?.data?.detail ?? err.message));
    }
  };

      const toggleRule = async (id) => {
    // optimistic update — flip immediately
    setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));

    try {
      const updated = await api.toggleRule(id);
      // real backend returns full rule — merge it in
      setRules(prev => prev.map(r => r.id === id ? { ...r, ...updated } : r));
    } catch (err) {
      // rollback on failure
      setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
      alert('Failed to toggle rule: ' + (err.response?.data?.detail ?? err.message));
    }
  };

          const handleCreateRule = async (e) => {
    e.preventDefault();
    try {
      const created = await api.createRule({
        ...newRule,
        algorithm: 'Custom Regex Pattern',
      });
      setRules(prev => [created, ...prev]);
      setShowAddModal(false);
      setNewRule({
        name: '',
        identifier: '',
        category: 'Government ID',
        pattern: '',
        confidenceThreshold: 90,
        complianceRef: 'DPDP Act 2023'
      });
    } catch (err) {
      alert('Failed to create rule: ' + (err.response?.data?.detail ?? err.message));
    }
  };
  const filteredRules = rules.filter(r => 
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.identifier.toLowerCase().includes(search.toLowerCase()) ||
    r.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Detection Rules & Classifiers</h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              {rules.filter(r => r.enabled).length} of {rules.length} Active
            </span>
          </div>
          <p className="text-slate-500 text-sm mt-0.5">
            Pre-trained algorithmic patterns, Verhoeff checksums, and NER models for PII classification.
          </p>
        </div>

        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs hover:shadow transition-all cursor-pointer"
        >
          <Plus size={16} />
          <span>New Custom Rule</span>
        </button>
      </div>

      {/* Interactive Live Pattern Sandbox / Tester */}
      <div className="bg-white rounded-xl border border-slate-200 card-shadow p-5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <Zap size={16} />
            </div>
            <h2 className="text-sm font-bold text-slate-900">Live PII Classifier Sandbox</h2>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">Test real-time matching against active rules</span>
        </div>

        <div className="space-y-3">
          <textarea
            rows={2}
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            placeholder="Type or paste text containing personal data to test active detection rules..."
            className="w-full text-xs font-mono p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white resize-none"
          />

          <div className="flex items-center justify-between">
            <button
              onClick={runLiveTest}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Play size={13} className="fill-white" />
              <span>Evaluate Text</span>
            </button>

            {testResults.length > 0 && (
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {testResults.length} Personal Identifiers Detected
              </span>
            )}
          </div>

          {/* Test Results Output */}
          {testResults.length > 0 && (
            <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Detected Entities</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {testResults.map((res, i) => (
                  <div key={i} className="bg-white p-2.5 rounded-lg border border-slate-200 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-800">{res.ruleName}</p>
                      <p className="text-[11px] font-mono text-blue-600 mt-0.5">Matched: {res.matches.join(', ')}</p>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                      {res.confidence}% Conf
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Rules Filter Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
          <input 
            type="text"
            placeholder="Search rules (e.g. Aadhaar, PAN, Card)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Rules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredRules.map((rule) => (
          <div 
            key={rule.id}
            className={`p-5 rounded-xl border card-shadow bg-white transition-all space-y-3 ${
              rule.enabled ? 'border-slate-200 hover:border-blue-300' : 'border-slate-200/60 opacity-60'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 text-sm">{rule.name}</h3>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                    {rule.identifier}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{rule.category}</p>
              </div>

              {/* Toggle Switch */}
              <button
                type="button"
                onClick={() => toggleRule(rule.id)}
                className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                  rule.enabled ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <div 
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                    rule.enabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Pattern snippet */}
            <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 font-mono text-[11px] text-slate-700 truncate">
              <span className="text-slate-400 select-none mr-2">// Pattern:</span>
              <code>{rule.pattern}</code>
            </div>

            <div className="flex items-center justify-between text-xs pt-1 text-slate-500 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <span>Algo: <strong className="text-slate-700">{rule.algorithm}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                  {rule.confidenceThreshold}% Min Conf
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* New Custom Rule Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-blue-100 text-blue-700">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-base">Create Custom Detection Rule</h3>
                  <p className="text-xs text-slate-500">Define proprietary regex or keyword classifiers</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateRule} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Rule Name *</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Employee ID, Driving License"
                  value={newRule.name}
                  onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                  className="w-full text-sm bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Identifier Slug *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. PII_CUSTOM_EMPID"
                    value={newRule.identifier}
                    onChange={(e) => setNewRule({ ...newRule, identifier: e.target.value.toUpperCase() })}
                    className="w-full text-sm font-mono bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Category</label>
                  <select
                    value={newRule.category}
                    onChange={(e) => setNewRule({ ...newRule, category: e.target.value })}
                    className="w-full text-sm bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="Name">Name</option>
                    <option value="Email ID">Email ID</option>
                    <option value="Phone Number">Phone Number</option>
                    <option value="Financial Data">Financial Data</option>
                    <option value="Government ID">Government ID</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Regex Pattern *</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. ^EMP-[0-9]{6}$"
                  value={newRule.pattern}
                  onChange={(e) => setNewRule({ ...newRule, pattern: e.target.value })}
                  className="w-full text-sm font-mono bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-bold text-slate-700 uppercase tracking-wider">Confidence Threshold</label>
                  <span className="font-mono font-bold text-blue-700">{newRule.confidenceThreshold}%</span>
                </div>
                <input 
                  type="range"
                  min="50"
                  max="99"
                  value={newRule.confidenceThreshold}
                  onChange={(e) => setNewRule({ ...newRule, confidenceThreshold: Number(e.target.value) })}
                  className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-lg"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-xs"
                >
                  Register Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
