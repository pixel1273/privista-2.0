// src/services/api.js
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api';
const USE_MOCK     = import.meta.env.VITE_USE_MOCK === 'true';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
});

// Helper: try network, fall back to mock on any failure
async function get(path, mockFallback) {
  if (USE_MOCK) {
    console.info(`[mock] GET ${path} — mock mode active`);
    return mockFallback;
  }
  try {
    const res = await client.get(path);
    return res.data;
  } catch (err) {
    console.warn(`[api] GET ${path} failed — falling back to mock data:`, err.message);
    return mockFallback;
  }
}
const mockScans = new Map();

export const mockSummary = {
  total_sources: 28,
  total_sources_sub: '24 databases, 4 object stores',
  pii_fields: 342,
  pii_change: '+12 this week',
  metadata_matched: 314,
  metadata_percentage: '91%',
  evidence_gaps: 28,
  gap_percentage: '8%',
  compliance_status: '91%',
  compliance_sub: '314 of 342 fields documented',
  last_scan_date: '2026-10-18 09:42 IST',
};

export const mockCharts = {
  pii_by_class: [
    { name: 'Name',          value: 62, percentage: '18.1%', color: '#2563eb' },
    { name: 'Email ID',      value: 78, percentage: '22.8%', color: '#0ea5e9' },
    { name: 'Phone Number',  value: 54, percentage: '15.8%', color: '#10b981' },
    { name: 'Financial Data',value: 71, percentage: '20.8%', color: '#f59e0b' },
    { name: 'Government ID', value: 77, percentage: '22.5%', color: '#8b5cf6' },
  ],
  trend: [
    { date: 'Oct 12', value: 298, gaps: 41 },
    { date: 'Oct 13', value: 305, gaps: 39 },
    { date: 'Oct 14', value: 312, gaps: 36 },
    { date: 'Oct 15', value: 321, gaps: 34 },
    { date: 'Oct 16', value: 328, gaps: 32 },
    { date: 'Oct 17', value: 335, gaps: 30 },
    { date: 'Oct 18', value: 342, gaps: 28 },
  ],
};

export const mockInventory = [
  { id: 'inv-001', field: 'customer_name',       class: 'Name',          source: 'kyc_prod.customers.full_name',        purpose: 'Identity Verification (KYC)', retention: '7 Years statutory', sensitivity: 'High',     encryption: 'AES-256 GCM',           department: 'Compliance & Risk', status: 'Matched' },
  { id: 'inv-002', field: 'email_address',       class: 'Email ID',      source: 'crm.contacts.email',                  purpose: 'Account Notifications',       retention: '2 Years',           sensitivity: 'Medium',   encryption: 'AES-256 GCM',           department: 'Marketing',         status: 'Matched' },
  { id: 'inv-003', field: 'phone_number',        class: 'Phone Number',  source: 'crm.contacts.phone',                  purpose: 'Customer Support',            retention: '2 Years',           sensitivity: 'Medium',   encryption: 'AES-256 GCM',           department: 'Customer Success',  status: 'Matched' },
  { id: 'inv-004', field: 'aadhaar_number',      class: 'Government ID', source: 'kyc_prod.identity.aadhaar',           purpose: 'Identity Verification (KYC)', retention: '7 Years statutory', sensitivity: 'Critical', encryption: 'Tokenized Vault',       department: 'Compliance & Risk', status: 'Matched' },
  { id: 'inv-005', field: 'pan_number',          class: 'Government ID', source: 'kyc_prod.identity.pan',               purpose: 'Tax Reporting',               retention: '7 Years statutory', sensitivity: 'Critical', encryption: 'Tokenized Vault',       department: 'Finance',           status: 'Matched' },
  { id: 'inv-006', field: 'credit_card_number',  class: 'Financial Data',source: 'payments.cards.card_number',          purpose: 'Billing Settlement',          retention: '3 Years',           sensitivity: 'Critical', encryption: 'Tokenized Vault',       department: 'Finance',           status: 'Matched' },
  { id: 'inv-007', field: 'bank_account_number', class: 'Financial Data',source: 'payments.accounts.account_no',        purpose: 'Unspecified',                 retention: 'Undefined',         sensitivity: 'High',     encryption: 'AES-256 GCM',           department: 'Finance',           status: 'Evidence Gap' },
  { id: 'inv-008', field: 'applicant_name',      class: 'Name',          source: 'underwriting.applications.applicant_name', purpose: 'Unspecified',            retention: 'Undefined',         sensitivity: 'High',     encryption: 'AES-256 GCM',           department: 'Underwriting',      status: 'Evidence Gap' },
  { id: 'inv-009', field: 'contact_email',       class: 'Email ID',      source: 'support.tickets.contact_email',       purpose: 'Support Communication',       retention: '1 Year',            sensitivity: 'Medium',   encryption: 'AES-256 GCM',           department: 'Customer Success',  status: 'Matched' },
  { id: 'inv-010', field: 'debit_card_number',   class: 'Financial Data',source: 'payments.debit_cards.card_number',    purpose: 'Unspecified',                 retention: 'Undefined',         sensitivity: 'Critical', encryption: 'Plaintext (Pending Fix)', department: 'Finance',         status: 'Evidence Gap' },
  { id: 'inv-011', field: 'created_at',          class: 'Non-PII',       source: 'analytics.events.created_at',         purpose: 'Event timestamp logging',     retention: '30 Days',           sensitivity: 'None',     encryption: 'N/A',                   department: 'Engineering',      status: 'Non-PII' },
  { id: 'inv-012', field: 'favorite_color',      class: 'Non-PII',       source: 'analytics.preferences.favorite_color',purpose: 'UI Theme Customization',      retention: 'Indefinite',        sensitivity: 'None',     encryption: 'N/A',                   department: 'Product',          status: 'Non-PII' },
];

export const mockEvidenceGaps = [
  { id: 'gap-001', field: 'bank_account_number', source: 'payments.accounts.account_no',            class: 'Financial Data', severity: 'High',     recommendation: 'Assign processing purpose and retention for payout accounts.',      gapReason: 'Missing purpose and retention',           missingAttributes: ['purpose', 'retention'] },
  { id: 'gap-002', field: 'applicant_name',      source: 'underwriting.applications.applicant_name', class: 'Name',           severity: 'High',     recommendation: 'Assign processing purpose and retention for applicant names.',      gapReason: 'Missing purpose and retention',           missingAttributes: ['purpose', 'retention'] },
  { id: 'gap-003', field: 'debit_card_number',   source: 'payments.debit_cards.card_number',         class: 'Financial Data', severity: 'Critical', recommendation: 'Assign purpose, retention, and encryption for debit card numbers.', gapReason: 'Missing purpose, retention, encryption', missingAttributes: ['purpose', 'retention', 'encryption'] },
  { id: 'gap-004', field: 'aadhaar_number',      source: 'legacy.customer_dump.aadhaar',             class: 'Government ID',  severity: 'Critical', recommendation: 'Assign purpose, retention, and owner for legacy Aadhaar records.', gapReason: 'Missing purpose, retention, department', missingAttributes: ['purpose', 'retention', 'department'] },
];

export const mockRules = [
  { id: 'rule-001', name: 'Aadhaar Number',             identifier: 'IN_AADHAAR',     category: 'Government ID',  pattern: '^[2-9]{1}[0-9]{3}\\s[0-9]{4}\\s[0-9]{4}$',                                algorithm: 'Verhoeff Checksum + Regex', confidenceThreshold: 95, enabled: true },
  { id: 'rule-002', name: 'PAN Card Number',            identifier: 'IN_PAN',         category: 'Government ID',  pattern: '^[A-Z]{5}[0-9]{4}[A-Z]{1}$',                                             algorithm: 'Regex Pattern',             confidenceThreshold: 95, enabled: true },
  { id: 'rule-003', name: 'Email Address',              identifier: 'EMAIL_ADDRESS',  category: 'Email ID',       pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',                     algorithm: 'Regex Pattern',             confidenceThreshold: 90, enabled: true },
  { id: 'rule-004', name: 'Phone Number',               identifier: 'PHONE_NUMBER',   category: 'Phone Number',   pattern: '^(\\+91|0)?[6-9][0-9]{9}$',                                              algorithm: 'Regex + libphonenumber',    confidenceThreshold: 88, enabled: true },
  { id: 'rule-005', name: 'Credit / Debit Card Number', identifier: 'CREDIT_CARD',    category: 'Financial Data', pattern: '^[0-9]{13,19}$',                                                         algorithm: 'Luhn Checksum + Regex',     confidenceThreshold: 92, enabled: true },
  { id: 'rule-006', name: 'Person Name',                identifier: 'PERSON',         category: 'Name',           pattern: '^[A-Z][a-z]+(\\s[A-Z][a-z]+)+$',                                         algorithm: 'spaCy NER (PERSON)',        confidenceThreshold: 85, enabled: true },
];

export const mockEvaluation = {
  overall: {
    precision: 95.6,
    precision_change: '+1.6%',
    recall: 95.6,
    recall_change: '+2.1%',
    f1_score: 95.6,
    f1_change: '+1.8%',
    latency_ms: 18,
  },
  categories: [
    { name: 'Name',           precision: 91.0, recall: 100.0, f1: 95.0 },
    { name: 'Email ID',       precision: 100.0, recall: 100.0, f1: 100.0 },
    { name: 'Phone Number',   precision: 100.0, recall: 100.0, f1: 100.0 },
    { name: 'Financial Data', precision: 100.0, recall: 100.0, f1: 100.0 },
    { name: 'Government ID',  precision: 100.0, recall: 100.0, f1: 100.0 },
  ],
  confusion_matrix: {
    true_positive: 44,
    false_positive: 2,
    false_negative: 2,
    true_negative: 12,
  },
};

export const mockReports = [
  { id: 'rep-001', title: 'Evidence Inventory Summary',         framework: 'Technical Evidence', summary: 'Complete inventory of discovered personal data fields with documented purpose, retention, and owner metadata.', generatedDate: '2026-10-18', score: '91% documented', status: 'Ready' },
  { id: 'rep-002', title: 'Evidence Gap Register',              framework: 'Technical Evidence', summary: 'List of discovered personal data fields missing purpose, retention, or owner metadata.',                          generatedDate: '2026-10-18', score: '28 gaps open',   status: 'Ready' },
  { id: 'rep-003', title: 'Detection Rules Configuration',      framework: 'Technical Evidence', summary: 'Snapshot of active configurable detection rules and confidence thresholds.',                                     generatedDate: '2026-10-17', score: '6 rules active', status: 'Ready' },
];
function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
// ---- Keep all mockX exports exactly as they are ----
// (mockSummary, mockCharts, mockInventory, mockEvidenceGaps,
//  mockRules, mockEvaluation, mockReports)

export const api = {
  // ---- READ (already used by your pages) ----
  getSummary:      () => get('/dashboard/summary', mockSummary),
  getCharts:       () => get('/dashboard/charts',  mockCharts),
  getInventory:    () => get('/inventory/',        mockInventory),
  getEvidenceGaps: () => get('/evidence-gaps/',    mockEvidenceGaps),
  getRules:        () => get('/rules/',            mockRules),
  getEvaluation:   () => get('/evaluation/',       mockEvaluation),
  getReports:      () => get('/reports/',          mockReports),

 
  updateInventory: async (id, patch) => {
    try { return (await client.patch(`/inventory/${id}`, patch)).data; }
    catch (err) {
      if (USE_MOCK) { console.warn('[mock] updateInventory', err.message); return { id, ...patch }; }
      throw err;
    }
  },

  deleteInventory: async (id) => {
    try { return (await client.delete(`/inventory/${id}`)).data; }
    catch (err) {
      if (USE_MOCK) { console.warn('[mock] deleteInventory', err.message); return { success: true, deleted_id: id }; }
      throw err;
    }
  },

  resolveGap: async (id, metadata) => {
    try { return (await client.post(`/evidence-gaps/${id}/resolve`, metadata)).data; }
    catch (err) {
      if (USE_MOCK) { console.warn('[mock] resolveGap', err.message); return { id, ...metadata }; }
      throw err;
    }
  },

  toggleRule: async (id) => {
    try { return (await client.post(`/rules/${id}/toggle`)).data; }
    catch (err) {
      if (USE_MOCK) { console.warn('[mock] toggleRule', err.message); return { id }; }
      throw err;
    }
  },

  createRule: async (rule) => {
    try { return (await client.post('/rules/', rule)).data; }
    catch (err) {
      if (USE_MOCK) {
        console.warn('[mock] createRule', err.message);
        return { ...rule, id: `rule-${Date.now()}`, enabled: true, matchedCount: 0 };
      }
      throw err;
    }
  },

  testRules: async (text) => {
    try { return (await client.post('/rules/test', { text })).data; }
    catch (err) {
      if (USE_MOCK) { console.warn('[mock] testRules', err.message); return []; }
      throw err;
    }
  },

    testSqlConnection: async (config) => {
    try { return (await client.post('/scan/test-connection', config)).data; }
    catch (err) {
      if (USE_MOCK) {
        if (!config.host?.trim()) {
          return { success: false, message: 'Host is required', tables: [] };
        }
        return { success: true, message: 'Connection successful (mock)', tables: ['users', 'orders', 'events'] };
      }
      throw err;
    }
  },

  uploadCsv: async (file) => {
    try {
      const fd = new FormData();
      fd.append('file', file);
      return (await client.post('/scan/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })).data;
    } catch (err) {
      if (USE_MOCK) {
        return { scanId: `mock-upload-${Date.now()}`, rowCount: 1000, columns: ['name', 'email'] };
      }
      throw err;
    }
  },

  startScan: async (payload) => {
    try { return (await client.post('/scan/start', payload)).data; }
    catch (err) {
      if (USE_MOCK) {
        const scanId = `mock-scan-${Date.now()}`;
        mockScans.set(scanId, { startedAt: Date.now(), payload });
        return { scanId };
      }
      throw err;
    }
  },

  getScan: async (scanId) => {
    try { return (await client.get(`/scan/${scanId}`)).data; }
    catch (err) {
      if (USE_MOCK) {
        const state = mockScans.get(scanId);
        if (!state) return { status: 'unknown', progress: 0, logs: [] };

        const elapsed = Date.now() - state.startedAt;
        const progress = Math.min(100, Math.round((elapsed / 6000) * 100));
        const t = (ms) => new Date(state.startedAt + ms).toLocaleTimeString();

        const logs = [
          { text: 'Initiating discovery engine…', time: t(0) },
        ];
        if (progress >= 20) logs.push({ text: 'Parsing schema and column headers…',       time: t(1200) });
        if (progress >= 38) logs.push({ text: 'Sampling data rows with ML classifier…',   time: t(2300) });
        if (progress >= 55) logs.push({ text: 'Applying regex & checksum algorithms…',    time: t(3300) });
        if (progress >= 72) logs.push({ text: 'Running NER on text columns…',              time: t(4300) });
        if (progress >= 88) logs.push({ text: 'Mapping findings to frameworks…',           time: t(5300) });
        if (progress >= 100) logs.push({ text: 'Scan complete — findings ready.',          time: t(6000) });

        return {
          status: progress >= 100 ? 'completed' : 'running',
          progress,
          logs,
        };
      }
      throw err;
    }
  },
  getScanResults: (scanId) =>
    client.get(`/scan/${scanId}/results`).then(r => r.data),

    downloadReport: async (id, format = 'json', reportData = null) => {
    try {
      const res = await client.get(`/reports/${id}/download`, {
        params: { format },
        responseType: 'blob'
      });
      let filename = `${id}_report.${format}`;
      const disposition = res.headers?.['content-disposition'] || res.headers?.['Content-Disposition'];
      if (disposition) {
        const match = disposition.match(/filename="?([^";]+)"?/);
        if (match && match[1]) {
          filename = match[1];
        }
      }
      triggerDownload(res.data, filename);
    } catch (err) {
      if (USE_MOCK && reportData) {
        console.warn('[mock] downloadReport', err.message);
        const body = format === 'json'
          ? JSON.stringify(reportData, null, 2)
          : `PDF generation requires backend.\n\nReport: ${reportData.title ?? id}\n${JSON.stringify(reportData, null, 2)}`;
        const mime = format === 'json' ? 'application/json' : 'text/plain';
        triggerDownload(new Blob([body], { type: mime }), `${id}_report.${format}`);
        return;
      }
      throw err;
    }
  },
};
