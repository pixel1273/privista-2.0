import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

// Fallback & Realistic Initial Mock Data
export const mockSummary = {
  total_sources: 14,
  total_sources_sub: '9 PostgreSQL, 3 MySQL, 2 SQLite databases',
  pii_fields: 342,
  pii_change: '+18 in last 7 days',
  metadata_matched: 314,
  metadata_percentage: '91.8%',
  evidence_gaps: 28,
  gap_percentage: '8.2%',
  compliance_status: '94.2% Compliant',
  compliance_sub: 'DPDP 2023 & GDPR Ready',
  last_scan_date: 'Oct 19, 2026 • 10:15 AM',
  risk_score: 'Low (14/100)'
};

export const mockCharts = {
  pii_by_class: [
    { name: 'Financial Data', value: 112, percentage: '32.7%', color: '#2563eb' },
    { name: 'Identity & Gov IDs', value: 98, percentage: '28.6%', color: '#3b82f6' },
    { name: 'Contact Information', value: 64, percentage: '18.7%', color: '#60a5fa' },
    { name: 'Health & Biometrics', value: 42, percentage: '12.3%', color: '#93c5fd' },
    { name: 'Online Identifiers', value: 26, percentage: '7.7%', color: '#cbd5e1' }
  ],
  trend: [
    { date: 'Oct 13', value: 280, gaps: 42, scanned: 22 },
    { date: 'Oct 14', value: 295, gaps: 38, scanned: 24 },
    { date: 'Oct 15', value: 310, gaps: 35, scanned: 25 },
    { date: 'Oct 16', value: 318, gaps: 34, scanned: 26 },
    { date: 'Oct 17', value: 330, gaps: 31, scanned: 27 },
    { date: 'Oct 18', value: 336, gaps: 29, scanned: 28 },
    { date: 'Oct 19', value: 342, gaps: 28, scanned: 28 }
  ],
  risk_breakdown: [
    { category: 'Critical', count: 4, color: '#ef4444' },
    { category: 'High', count: 18, color: '#f59e0b' },
    { category: 'Medium', count: 86, color: '#3b82f6' },
    { category: 'Low', count: 234, color: '#94a3b8' }
  ]
};

export const mockInventory = [
  {
    id: 'inv-1',
    field: 'aadhaar_number',
    class: 'Identity & Gov IDs',
    source: 'Postgres (users_db.kyc_records)',
    purpose: 'Identity Verification (KYC)',
    retention: '5 Years post-closure',
    status: 'Matched',
    sensitivity: 'Critical',
    encryption: 'AES-256 GCM',
    matchedDate: '2026-10-18',
    department: 'Risk & Compliance'
  },
  {
    id: 'inv-2',
    field: 'pan_card_id',
    class: 'Financial Data',
    source: 'Postgres (users_db.tax_profiles)',
    purpose: 'Tax & Income Assessment',
    retention: '7 Years statutory',
    status: 'Matched',
    sensitivity: 'High',
    encryption: 'AES-256 GCM',
    matchedDate: '2026-10-18',
    department: 'Finance'
  },
  {
    id: 'inv-3',
    field: 'customer_email',
    class: 'Contact Information',
    source: 'MySQL (auth_db.user_accounts)',
    purpose: 'User Authentication & Notifications',
    retention: 'Active Account + 90 days',
    status: 'Matched',
    sensitivity: 'Medium',
    encryption: 'Hashed SHA-256',
    matchedDate: '2026-10-19',
    department: 'Engineering'
  },
  {
    id: 'inv-4',
    field: 'phone_number',
    class: 'Contact Information',
    source: 'Postgres (crm_db.leads)',
    purpose: 'Two-Factor Authentication & SMS Alerts',
    retention: '2 Years inactive',
    status: 'Matched',
    sensitivity: 'Medium',
    encryption: 'Encrypted at rest',
    matchedDate: '2026-10-17',
    department: 'Security'
  },
  {
    id: 'inv-5',
    field: 'credit_card_hash',
    class: 'Financial Data',
    source: 'Postgres (payments_db.tokenized_cards)',
    purpose: 'Recurring Subscription Billing',
    retention: 'PCI-DSS Tokenized / 30 Days',
    status: 'Matched',
    sensitivity: 'Critical',
    encryption: 'PCI Compliant Vault',
    matchedDate: '2026-10-19',
    department: 'Payments'
  },
  {
    id: 'inv-6',
    field: 'medical_history_notes',
    class: 'Health & Biometrics',
    source: 'MySQL (claims_db.underwriting_records)',
    purpose: 'Unspecified',
    retention: 'Undefined',
    status: 'Evidence Gap',
    sensitivity: 'Critical',
    encryption: 'AES-256 at rest',
    matchedDate: '2026-10-19',
    department: 'Insurance Claims'
  },
  {
    id: 'inv-7',
    field: 'biometric_face_vector',
    class: 'Health & Biometrics',
    source: 'Postgres (ai_db.face_encodings)',
    purpose: 'Fraud Prevention & Liveness Detection',
    retention: 'Undefined',
    status: 'Evidence Gap',
    sensitivity: 'Critical',
    encryption: 'Client-side Encrypted',
    matchedDate: '2026-10-16',
    department: 'AI Research'
  },
  {
    id: 'inv-8',
    field: 'ip_address_raw',
    class: 'Online Identifiers',
    source: 'SQLite (analytics_db.clickstream_log)',
    purpose: 'Anomaly Detection & Geolocation',
    retention: '30 Days Rolling',
    status: 'Matched',
    sensitivity: 'Low',
    encryption: 'In-Transit TLS 1.3',
    matchedDate: '2026-10-19',
    department: 'DevOps'
  },
  {
    id: 'inv-9',
    field: 'bank_account_number',
    class: 'Financial Data',
    source: 'Postgres (payouts_db.beneficiaries)',
    purpose: 'Vendor & Settlement Payouts',
    retention: '8 Years financial audit',
    status: 'Matched',
    sensitivity: 'High',
    encryption: 'AES-256 Vault',
    matchedDate: '2026-10-18',
    department: 'Treasury'
  },
  {
    id: 'inv-10',
    field: 'device_fingerprint_id',
    class: 'Online Identifiers',
    source: 'MySQL (security_db.session_tokens)',
    purpose: 'Session hijacking protection',
    retention: 'Undefined',
    status: 'Evidence Gap',
    sensitivity: 'Medium',
    encryption: 'Plaintext',
    matchedDate: '2026-10-19',
    department: 'Security'
  }
];

export const mockEvidenceGaps = [
  {
    id: 'gap-1',
    field: 'medical_history_notes',
    source: 'MySQL (claims_db.underwriting_records)',
    class: 'Health & Biometrics',
    severity: 'High',
    missingAttributes: ['Business Purpose', 'Retention Schedule', 'Data Protection Impact Assessment (DPIA)'],
    lawViolation: 'DPDP Act Sec 6(1) & GDPR Art 9',
    recommendation: 'Define lawful basis, assign 3-year statutory medical retention period, and classify as Special Category Data.'
  },
  {
    id: 'gap-2',
    field: 'biometric_face_vector',
    source: 'Postgres (ai_db.face_encodings)',
    class: 'Health & Biometrics',
    severity: 'Critical',
    missingAttributes: ['Retention Schedule', 'Explicit Consent Tracking Mechanism'],
    lawViolation: 'DPDP Act Sec 4 & GDPR Art 9(2)(a)',
    recommendation: 'Enforce 24-hour auto-purge post verification and attach user consent verification ledger.'
  },
  {
    id: 'gap-3',
    field: 'device_fingerprint_id',
    source: 'MySQL (security_db.session_tokens)',
    class: 'Online Identifiers',
    severity: 'Medium',
    missingAttributes: ['Retention Schedule', 'Encryption at Rest'],
    lawViolation: 'ePrivacy Directive & DPDP Sec 8(5)',
    recommendation: 'Implement 60-day auto-expiry TTL on session_tokens table rows and enable column-level AES-256 encryption.'
  },
  {
    id: 'gap-4',
    field: 'gps_live_coords',
    source: 'Postgres (fleet_db.driver_locations)',
    class: 'Location Data',
    severity: 'High',
    missingAttributes: ['Data Retention Policy', 'Purpose Specification'],
    lawViolation: 'GDPR Art 5(1)(e)',
    recommendation: 'Truncate coordinates to 2 decimal places after order completion and purge after 14 days.'
  }
];

export const mockRules = [
  {
    id: 'rule-1',
    name: 'Indian Aadhaar Number',
    identifier: 'PII_IN_AADHAAR',
    category: 'Identity & Gov IDs',
    pattern: '^[2-9]{1}[0-9]{3}\\s[0-9]{4}\\s[0-9]{4}$',
    confidenceThreshold: 95,
    algorithm: 'Verhoeff Checksum + Regex',
    enabled: true,
    matchedCount: 98,
    complianceRef: 'DPDP Act 2023 / UIDAI Standard'
  },
  {
    id: 'rule-2',
    name: 'Indian Permanent Account Number (PAN)',
    identifier: 'PII_IN_PAN',
    category: 'Financial Data',
    pattern: '^[A-Z]{5}[0-9]{4}[A-Z]{1}$',
    confidenceThreshold: 98,
    algorithm: 'Strict Format Regex + Check Digit',
    enabled: true,
    matchedCount: 142,
    complianceRef: 'Income Tax Act / DPDP Act'
  },
  {
    id: 'rule-3',
    name: 'Credit / Debit Card (Luhn Algorithm)',
    identifier: 'PII_CARD_LUHN',
    category: 'Financial Data',
    pattern: '^4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13}$',
    confidenceThreshold: 99,
    algorithm: 'MOD-10 Luhn Check',
    enabled: true,
    matchedCount: 56,
    complianceRef: 'PCI-DSS v4.0'
  },
  {
    id: 'rule-4',
    name: 'Indian Passport Number',
    identifier: 'PII_IN_PASSPORT',
    category: 'Identity & Gov IDs',
    pattern: '^[A-PR-WYa-pr-wy][1-9]\\d\\s?\\d{4}[1-9]$',
    confidenceThreshold: 92,
    algorithm: 'Regex + Context Classifier',
    enabled: true,
    matchedCount: 34,
    complianceRef: 'Ministry of External Affairs / DPDP'
  },
  {
    id: 'rule-5',
    name: 'Electronic Health Record (EHR / ICD-10)',
    identifier: 'PII_HEALTH_ICD10',
    category: 'Health & Biometrics',
    pattern: '^[A-TV-Z][0-9][0-9AB]\\.?[0-9A-TV-Z]{0,4}$',
    confidenceThreshold: 88,
    algorithm: 'Biomedical Named Entity Recognition (NER)',
    enabled: true,
    matchedCount: 42,
    complianceRef: 'HIPAA & DPDP Act'
  },
  {
    id: 'rule-6',
    name: 'International Phone Number (E.164)',
    identifier: 'PII_PHONE_E164',
    category: 'Contact Information',
    pattern: '^\\+?[1-9]\\d{1,14}$',
    confidenceThreshold: 94,
    algorithm: 'libphonenumber parser',
    enabled: true,
    matchedCount: 168,
    complianceRef: 'GDPR / DPDP Act'
  }
];

export const mockEvaluation = {
  overall: {
    precision: 93.8,
    precision_change: '+1.6%',
    recall: 91.2,
    recall_change: '+2.1%',
    f1_score: 92.5,
    f1_change: '+1.8%',
    total_test_samples: 12500,
    latency_ms: 18.4
  },
  categories: [
    { name: 'Indian Gov IDs', precision: 96.5, recall: 94.2, f1: 95.3, samples: 3400 },
    { name: 'Financial & Banking', precision: 95.8, recall: 92.0, f1: 93.9, samples: 3100 },
    { name: 'Contact & Addresses', precision: 94.1, recall: 91.8, f1: 92.9, samples: 2800 },
    { name: 'Health & Medical', precision: 89.2, recall: 88.5, f1: 88.8, samples: 1800 },
    { name: 'Online Telemetry & IP', precision: 93.4, recall: 89.5, f1: 91.4, samples: 1400 }
  ],
  confusion_matrix: {
    true_positive: 11400,
    false_positive: 280,
    false_negative: 320,
    true_negative: 8200
  }
};

export const mockReports = [
  {
    id: 'rep-01',
    title: 'DPDP Act 2023 Readiness & Data Fiduciary Audit',
    framework: 'India DPDP Act 2023',
    generatedDate: 'Oct 18, 2026',
    score: '94 / 100',
    status: 'Ready for Review',
    summary: 'Assessed all 28 data sources for lawful consent, notice obligations, purpose limitation and breach reporting mechanisms.'
  },
  {
    id: 'rep-02',
    title: 'GDPR Article 30 Records of Processing Activities (RoPA)',
    framework: 'EU GDPR',
    generatedDate: 'Oct 14, 2026',
    score: '91 / 100',
    status: 'Certified',
    summary: 'Automated synthesis of controller-processor data inventory, cross-border transfers and retention periods.'
  },
  {
    id: 'rep-03',
    title: 'Quarterly Evidence Gap & Remediation Ledger',
    framework: 'Internal Privacy Governance',
    generatedDate: 'Oct 10, 2026',
    score: '88 / 100',
    status: 'Action Required',
    summary: 'Identified 28 unassigned or missing metadata entries across S3 underwriting documents and vision-ai encodings.'
  }
];

// API Endpoints with graceful fallback
export const api = {
  getSummary: async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/dashboard/summary`, { timeout: 1500 });
      return res.data;
    } catch {
      return mockSummary;
    }
  },

  getCharts: async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/dashboard/charts`, { timeout: 1500 });
      return res.data;
    } catch {
      return mockCharts;
    }
  },

  getInventory: async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/inventory/`, { timeout: 1500 });
      return res.data;
    } catch {
      return mockInventory;
    }
  },

  getEvidenceGaps: async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/evidence-gaps/`, { timeout: 1500 });
      return res.data;
    } catch {
      return mockEvidenceGaps;
    }
  },

  getRules: async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/rules/`, { timeout: 1500 });
      return res.data;
    } catch {
      return mockRules;
    }
  },

  getEvaluation: async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/evaluation/`, { timeout: 1500 });
      return res.data;
    } catch {
      return mockEvaluation;
    }
  },

  getReports: async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/reports/`, { timeout: 1500 });
      return res.data;
    } catch {
      return mockReports;
    }
  }
};
