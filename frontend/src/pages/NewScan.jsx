import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import {
  Database,
  Play,
  CheckCircle2,
  Loader2,
  ArrowRight,
  FileSpreadsheet,
  Upload,
  Link2,
  X,
  Eye,
  EyeOff,
  Info,
  Check
} from 'lucide-react';

// ─── Data Source Mode ─────────────────────────────────────────────────────────
const SOURCE_MODES = [
  {
    id: 'csv',
    title: 'Upload CSV File',
    subtitle: 'Upload a structured .csv file for PII discovery',
    icon: FileSpreadsheet,
  },
  {
    id: 'sql',
    title: 'Connect SQL Database',
    subtitle: 'Directly connect to a PostgreSQL or MySQL database',
    icon: Database,
  },
];

// ─── SQL Dialect options ───────────────────────────────────────────────────────
const SQL_DIALECTS = ['PostgreSQL', 'MySQL', 'SQLite'];

export default function NewScan() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const pollRef = useRef(null);   
  // Source mode
  const [sourceMode, setSourceMode] = useState('csv');

  // CSV state
  const [csvFile, setCsvFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  // SQL connection state
  const [sqlConfig, setSqlConfig] = useState({
    dialect: 'PostgreSQL',
    host: '',
    port: '5432',
    dbName: '',
    username: '',
    password: '',
    schema: 'public',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isTestingConn, setIsTestingConn] = useState(false);
  const [connStatus, setConnStatus] = useState(null); // null | 'success' | 'error'

  // Scan config state
  const [scanMode, setScanMode] = useState('deep');
  const [threshold, setThreshold] = useState(90);
  const [checklist, setChecklist] = useState({ purpose: true, retention: true, department: true, encryption: false });

  // Scanner execution state
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scanLogs, setScanLogs] = useState([]);
  const [scanCompleted, setScanCompleted] = useState(false);

  useEffect(() => {
    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, []);

  // ── CSV handlers ─────────────────────────────────────────────────────────────
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file && file.name.endsWith('.csv')) setCsvFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.name.endsWith('.csv')) setCsvFile(file);
  };

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);

  // ── SQL handlers ──────────────────────────────────────────────────────────────
  const handleSqlChange = (key, value) => setSqlConfig(prev => ({ ...prev, [key]: value }));

    const handleTestConnection = async () => {
    setIsTestingConn(true);
    setConnStatus(null);
    try {
      const res = await api.testSqlConnection(sqlConfig);
      setConnStatus(res.success ? 'success' : 'error');
    } catch (err) {
      setConnStatus('error');
      console.error('test connection failed', err);
    } finally {
      setIsTestingConn(false);
    }
  };
  // ── Scan launch ───────────────────────────────────────────────────────────────
  const canLaunch = sourceMode === 'csv' ? !!csvFile : connStatus === 'success';

    const handleStartScan = async () => {
    if (!canLaunch || isScanning) return;

    setIsScanning(true);
    setProgress(0);
    setScanCompleted(false);
    setScanLogs([]);

    try {
      // 1. Upload CSV if that's the chosen source
      let sourceRef;
      if (sourceMode === 'csv') {
        const upload = await api.uploadCsv(csvFile);
        sourceRef = upload.scanId;
      } else {
        sourceRef = sqlConfig;
      }

      // 2. Kick off the scan
      const { scanId } = await api.startScan({
        sourceType: sourceMode,
        sourceRef,
        scanMode,
        threshold,
        checklist: checklist,
      });

      // 3. Poll every 1 second until completed or failed
      pollRef.current = setInterval(async () => {
        try {
          const s = await api.getScan(scanId);
          setProgress(s.progress ?? 0);
          setScanLogs(s.logs ?? []);

          if (s.status === 'completed' || s.status === 'failed') {
            clearInterval(pollRef.current);
            pollRef.current = null;
            setIsScanning(false);
            if (s.status === 'completed') {
             
              try { await api.getScanResults(scanId); } catch (_) { /* best-effort */ }
            }
            setScanCompleted(s.status === 'completed');
          }
        } catch (pollErr) {
          clearInterval(pollRef.current);
          pollRef.current = null;
          setIsScanning(false);
          console.error('scan poll failed', pollErr);
        }
      }, 1000);
    } catch (err) {
      setIsScanning(false);
      alert('Scan start failed: ' + (err.response?.data?.detail ?? err.message));
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* ── Page Header ────────────────────────────────────────────────────────── */}
      <div className="pb-3 border-b border-slate-200">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Privacy Discovery Scanner</h1>
        <p className="text-slate-500 text-sm mt-0.5">
          Upload a CSV file or connect to a SQL database to identify uncataloged personal data.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Left / Center column ───────────────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-6">

          {/* ── Step 1: Choose Source Type ─────────────────────────────────────── */}
          <div className="bg-white rounded-xl border border-slate-200 card-shadow p-5">
            <h2 className="text-base font-bold text-slate-900 mb-1">1. Select Data Source Type</h2>
            <p className="text-xs text-slate-500 mb-4">Choose how you want to provide data for this scan.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SOURCE_MODES.map((mode) => {
                const Icon = mode.icon;
                const active = sourceMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => { setSourceMode(mode.id); setConnStatus(null); }}
                    className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                      active
                        ? 'border-blue-500 bg-blue-50/50 shadow-xs ring-1 ring-blue-500/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className={`p-2 rounded-lg mt-0.5 ${active ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                      <Icon size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{mode.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{mode.subtitle}</p>
                    </div>
                    {active && <Check size={14} className="text-blue-600 ml-auto shrink-0 mt-1" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Step 2: Source Input ────────────────────────────────────────────── */}
          <div className="bg-white rounded-xl border border-slate-200 card-shadow p-5">
            {sourceMode === 'csv' ? (
              <>
                <h2 className="text-base font-bold text-slate-900 mb-1">2. Upload CSV File</h2>
                <p className="text-xs text-slate-500 mb-4">Only <code className="bg-slate-100 px-1 rounded text-slate-700">.csv</code> files are accepted. Max size: 50 MB.</p>

                {/* Drop zone */}
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onClick={() => !csvFile && fileInputRef.current?.click()}
                  className={`relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed py-12 transition-all cursor-pointer ${
                    isDragging
                      ? 'border-blue-500 bg-blue-50'
                      : csvFile
                      ? 'border-emerald-400 bg-emerald-50/50 cursor-default'
                      : 'border-slate-300 hover:border-blue-400 hover:bg-blue-50/30'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    className="hidden"
                    onChange={handleFileChange}
                  />

                  {csvFile ? (
                    <>
                      <div className="p-3 bg-emerald-100 rounded-full">
                        <FileSpreadsheet size={24} className="text-emerald-600" />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-bold text-slate-900">{csvFile.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{(csvFile.size / 1024).toFixed(1)} KB · Ready to scan</p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setCsvFile(null); }}
                        className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 font-semibold border border-red-200 bg-red-50 hover:bg-red-100 rounded-lg px-3 py-1.5 transition-colors cursor-pointer"
                      >
                        <X size={12} /> Remove file
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="p-3 bg-blue-100 rounded-full">
                        <Upload size={24} className="text-blue-600" />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-semibold text-slate-700">
                          Drop your CSV here, or <span className="text-blue-600 underline">browse</span>
                        </p>
                        <p className="text-xs text-slate-400 mt-1">Supports structured data exports, KYC dumps, audit logs</p>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <>
                <h2 className="text-base font-bold text-slate-900 mb-1">2. SQL Database Connection</h2>
                <p className="text-xs text-slate-500 mb-4">Provide credentials to connect directly to your database.</p>

                <div className="space-y-3">
                  {/* Dialect */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Database Type</label>
                    <select
                      value={sqlConfig.dialect}
                      onChange={(e) => { handleSqlChange('dialect', e.target.value); setConnStatus(null); }}
                      className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-slate-800"
                    >
                      {SQL_DIALECTS.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>

                  {/* Host + Port */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Host</label>
                      <input
                        type="text"
                        placeholder="e.g. localhost or prod-db.internal"
                        value={sqlConfig.host}
                        onChange={(e) => { handleSqlChange('host', e.target.value); setConnStatus(null); }}
                        className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 placeholder-slate-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Port</label>
                      <input
                        type="text"
                        value={sqlConfig.port}
                        onChange={(e) => { handleSqlChange('port', e.target.value); setConnStatus(null); }}
                        className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                      />
                    </div>
                  </div>

                  {/* Database name + Schema */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Database Name</label>
                      <input
                        type="text"
                        placeholder="e.g. kyc_prod"
                        value={sqlConfig.dbName}
                        onChange={(e) => { handleSqlChange('dbName', e.target.value); setConnStatus(null); }}
                        className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 placeholder-slate-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Schema</label>
                      <input
                        type="text"
                        placeholder="public"
                        value={sqlConfig.schema}
                        onChange={(e) => { handleSqlChange('schema', e.target.value); setConnStatus(null); }}
                        className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 placeholder-slate-400"
                      />
                    </div>
                  </div>

                  {/* Credentials */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Username</label>
                      <input
                        type="text"
                        placeholder="db_user"
                        value={sqlConfig.username}
                        onChange={(e) => { handleSqlChange('username', e.target.value); setConnStatus(null); }}
                        className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 placeholder-slate-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Password</label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          placeholder="••••••••"
                          value={sqlConfig.password}
                          onChange={(e) => { handleSqlChange('password', e.target.value); setConnStatus(null); }}
                          className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 pr-9 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 placeholder-slate-400"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(v => !v)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Test Connection */}
                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleTestConnection}
                      disabled={isTestingConn || !sqlConfig.host.trim()}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg border border-blue-300 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                    >
                      {isTestingConn ? <Loader2 size={13} className="animate-spin" /> : <Link2 size={13} />}
                      {isTestingConn ? 'Testing...' : 'Test Connection'}
                    </button>

                    {connStatus === 'success' && (
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                        <CheckCircle2 size={13} className="text-emerald-600" />
                        Connection successful
                      </span>
                    )}
                    {connStatus === 'error' && (
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded-lg">
                        <X size={13} className="text-red-600" />
                        Could not connect — check credentials
                      </span>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* ── Step 3: Scanning Parameters & Ruleset ────────────────────────────
               WHY IS THIS HERE?
               • Scan Depth controls HOW MUCH of the data the engine reads:
                 - Schema Only  → just column names (fast, coarse)
                 - Deep Pattern + ML → reads cell values, runs NER + checksum algos (recommended)
                 - Forensic Audit → every single row (thorough but slow)
               • ML Confidence Threshold sets the minimum probability for the AI
                 classifier to flag a field as PII — higher = fewer false positives.
               • Regulatory Framework Checkers tell the engine WHICH compliance
                 standard to map findings against (DPDP 2023, GDPR, PCI-DSS, HIPAA).
               These three parameters directly shape the evidence inventory and the
               gap report you'll see after the scan. ─────────────────────────────── -->
          */}
          <div className="bg-white rounded-xl border border-slate-200 card-shadow p-5">
            <div className="flex items-start justify-between mb-1">
              <h2 className="text-base font-bold text-slate-900">3. Scanning Parameters &amp; Ruleset</h2>
              <span className="flex items-center gap-1 text-[11px] text-blue-600 bg-blue-50 border border-blue-200 rounded-md px-2 py-0.5 font-medium">
                <Info size={11} />
                Controls scan behaviour
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Fine-tune detection depth, AI confidence level, and which regulatory frameworks to check against.
            </p>

            <div className="space-y-5">
              {/* Scan Mode */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  Scan Depth
                  <span className="ml-2 font-normal normal-case text-slate-400">— how much of the data the engine reads</span>
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'shallow', title: 'Schema Only', desc: 'Column-name regex — fast, coarse detection' },
                    { id: 'deep',    title: 'Deep Pattern + ML', desc: 'Cell-value inspection + NER + checksum algos' },
                    { id: 'full',    title: 'Forensic Audit', desc: '100 % row sampling — thorough but slow' },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setScanMode(mode.id)}
                      className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                        scanMode === mode.id
                          ? 'border-blue-600 bg-blue-50 text-blue-900 font-semibold'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <p className="text-xs font-bold">{mode.title}</p>
                      <p className="text-[11px] text-slate-500 font-normal mt-0.5 leading-relaxed">{mode.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Confidence Threshold */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    ML Confidence Threshold
                    <span className="ml-2 font-normal normal-case text-slate-400">— min probability to flag a field as PII</span>
                  </label>
                  <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    {threshold}%
                  </span>
                </div>
                <input
                  type="range"
                  min="60"
                  max="99"
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                  <span>60% — High recall, more flags</span>
                  <span>99% — High precision, zero false positives</span>
                </div>
              </div>

              {/* Configurable Evidence Checklist Attributes */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Required Evidence Checklist Attributes
                  <span className="ml-2 font-normal normal-case text-slate-400">— flags personal data fields lacking these attributes</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
                  {[
                    { key: 'purpose',    label: 'Declared Purpose' },
                    { key: 'retention',  label: 'Retention Schedule' },
                    { key: 'department', label: 'Department / Custodian' },
                    { key: 'encryption', label: 'Safeguard / Encryption' },
                  ].map((attr) => (
                    <label
                      key={attr.key}
                      className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer select-none transition-colors ${
                        checklist[attr.key]
                          ? 'border-blue-300 bg-blue-50/50 text-blue-900 font-medium'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checklist[attr.key]}
                        onChange={() => setChecklist(c => ({ ...c, [attr.key]: !c[attr.key] }))}
                        className="rounded accent-blue-600"
                      />
                      <span>{attr.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Right Column: Execution Console ─────────────────────────────────────── */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 card-shadow p-5 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Execution Console</h2>
              {isScanning && (
                <span className="flex items-center gap-1.5 text-xs text-blue-700 bg-blue-50 px-2 py-0.5 rounded font-semibold border border-blue-200">
                  <Loader2 size={13} className="animate-spin text-blue-600" />
                  Scanning
                </span>
              )}
              {scanCompleted && (
                <span className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-semibold border border-emerald-200">
                  <CheckCircle2 size={13} className="text-emerald-600" />
                  Finished
                </span>
              )}
            </div>

            {/* Progress bar */}
            <div className="mb-4">
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
                <span>Engine Progress</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-300 rounded-full"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Live Terminal */}
            <div className="bg-slate-950 text-slate-300 rounded-xl p-3.5 font-mono text-[11px] h-60 overflow-y-auto space-y-1.5 border border-slate-800">
              <div className="text-slate-500">// PriVista Privacy Discovery Engine v2.4</div>
              {scanLogs.length === 0 ? (
                <div className="text-slate-600 italic">
                  {canLaunch
                    ? 'Source ready. Click "Launch Privacy Scan" to begin.'
                    : sourceMode === 'csv'
                    ? 'Upload a CSV file to enable scanning.'
                    : 'Test your SQL connection to enable scanning.'}
                </div>
              ) : (
                scanLogs.map((log, i) => (
                  <div key={i} className="leading-relaxed">
                    <span className="text-blue-400">[{log.time}]</span> {log.text}
                  </div>
                ))
              )}
            </div>

            {/* Source summary badge */}
            {(csvFile || connStatus === 'success') && (
              <div className="mt-3 flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                {sourceMode === 'csv' ? (
                  <FileSpreadsheet size={14} className="text-blue-600 shrink-0" />
                ) : (
                  <Database size={14} className="text-blue-600 shrink-0" />
                )}
                <span className="text-xs text-slate-600 truncate font-medium">
                  {sourceMode === 'csv' ? csvFile?.name : `${sqlConfig.dialect} — ${sqlConfig.host}/${sqlConfig.dbName}`}
                </span>
                <CheckCircle2 size={13} className="text-emerald-500 shrink-0 ml-auto" />
              </div>
            )}

            {/* Launch buttons */}
            <div className="mt-4 space-y-2">
              {!scanCompleted ? (
                <button
                  type="button"
                  disabled={isScanning || !canLaunch}
                  onClick={handleStartScan}
                  className={`w-full py-2.5 px-4 rounded-lg font-bold text-sm shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    isScanning
                      ? 'bg-blue-400 text-white cursor-not-allowed'
                      : !canLaunch
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white hover:shadow-md'
                  }`}
                >
                  {isScanning ? (
                    <><Loader2 size={16} className="animate-spin" /> Scanning… ({progress}%)</>
                  ) : (
                    <><Play size={16} className="fill-white" /> Launch Privacy Scan</>
                  )}
                </button>
              ) : (
                <div className="space-y-2">
                  <button
                    onClick={() => navigate('/')}
                    className="w-full py-2.5 px-4 rounded-lg font-bold text-sm bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                  >
                    <span>View Updated Dashboard</span>
                    <ArrowRight size={16} />
                  </button>
                  <button
                    onClick={() => navigate('/inventory')}
                    className="w-full py-2.5 px-4 rounded-lg font-bold text-sm bg-white border border-blue-300 hover:bg-blue-50 text-blue-700 flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                  >
                    <span>Inspect Discovered Evidence</span>
                    <ArrowRight size={16} />
                  </button>
                  <button
                    onClick={() => { setScanCompleted(false); setProgress(0); setScanLogs([]); setCsvFile(null); setConnStatus(null); }}
                    className="w-full py-2 px-4 rounded-lg font-semibold text-xs border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Configure Another Scan
                  </button>
                </div>
              )}

              {!canLaunch && !isScanning && !scanCompleted && (
                <p className="text-center text-[11px] text-slate-400">
                  {sourceMode === 'csv' ? '⬆ Upload a CSV file first' : '⬆ Test your SQL connection first'}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
