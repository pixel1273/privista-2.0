


<p align="center">
  <img src="https://img.shields.io/badge/PS--019-Personal%20Data%20Discovery-10b981?style=for-the-badge" alt="PS-019" />
  <img src="https://img.shields.io/badge/Event-AIORI--3-f59e0b?style=for-the-badge" alt="AIORI-3" />
</p>

<h1 align="center">🛡️ PriVista</h1>
<h3 align="center"><em>Personal-Data Discovery & Privacy Evidence Inventory</em></h3>

<p align="center">
  An intelligent scanner that discovers Personally Identifiable Information (PII) across CSV files and SQL databases, links each discovered field to declared business purposes and retention schedules, and produces a structured evidence inventory for human review — flagging every gap where metadata is missing.
</p>
<div align="center">

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org/)
[![Presidio](https://img.shields.io/badge/Presidio-NLP-blue?style=for-the-badge&logo=microsoft)](https://microsoft.github.io/presidio/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Hackathon](https://img.shields.io/badge/Category-Cybersecurity-red?style=for-the-badge)](#)

</div>

---

## 📑 Table of Contents

| # | Section |
|---|---------|
| 1 | [Problem Statement](#-problem-statement) |
| 2 | [Our Solution — PriVista](#-our-solution--privista) |
| 3 | [Key Features](#-key-features) |
| 4 | [System Architecture](#-system-architecture) |
| 5 | [Tech Stack](#-tech-stack) |
| 6 | [Project Structure](#-project-structure) |
| 7 | [Core Workflow — How a Scan Works](#-core-workflow--how-a-scan-works) |
| 8 | [Detection Pipeline — Deep Dive](#-detection-pipeline--deep-dive) |
| 9 | [The 5 PII Data Classes](#-the-5-pii-data-classes) |
| 10 | [Evidence Inventory & Gap Analysis](#-evidence-inventory--gap-analysis) |
| 11 | [Evaluation Engine](#-evaluation-engine) |
| 12 | [Configurable Detection Rules](#-configurable-detection-rules) |
| 13 | [API Reference](#-api-reference) |
| 14 | [Frontend Pages](#-frontend-pages) |
| 15 | [Getting Started](#-getting-started) |
| 16 | [Data Files & Seed Scripts](#-data-files--seed-scripts) |

---

## 🔍 Problem Statement

> **PS-019 · Personal-Data Discovery and Privacy Evidence Inventory**
> *(Category: Cybersecurity — AIORI-3)*

Modern data-protection frameworks require organizations to **identify stored Personally Identifiable Information (PII)** and link it to **declared purposes and retention schedules**. Over time, personal-data fields accumulate across unindexed database tables and spreadsheets without clear documentation.

### The Challenge

Build a tool that:

1. **Identifies** candidate personal-data fields in synthetic structured datasets (CSV + SQL).
2. **Connects** them with declared purposes and retention metadata.
3. **Creates** a privacy evidence inventory for human review — *without* making legal compliance decisions.

### Key Requirements

| # | Requirement | How PriVista Addresses It |
|---|-------------|--------------------------|
| 1 | Support CSV and one SQL database | ✅ CSV upload + SQLite / PostgreSQL / MySQL scanning |
| 2 | Identify 5 predefined data classes | ✅ Name, Email, Phone, Financial, Government ID |
| 3 | Use a small manually labelled test set for evaluation | ✅ 3 test CSVs (`large_test_set.csv` + 2 `synthetic_kyc_payment_test_data` files) with every column labelled in `ground_truth.csv` (32 columns) |
| 4 | Detect candidate personal-data fields using configurable rules | ✅ YAML-driven rules + Presidio NLP + custom regex |
| 5 | Link discovered fields to purpose and retention metadata | ✅ Metadata Registry with automated lookups |
| 6 | Flag missing purpose or retention information | ✅ Evidence Gap tracker with severity ratings |
| 7 | Report per-class precision and recall | ✅ Evaluation engine with sklearn metrics |
| 8 | Clearly distinguish technical evidence from legal interpretation | ✅ Reports labelled as "Technical Evidence" only |
| 9 | No automatic lawful-basis determination or universal data-flow inference | ✅ System produces evidence for human review only |

### Expected Outcomes Delivered

- ✅ **Personal-data discovery scanner** — scans CSV files and SQL databases
- ✅ **Structured data inventory** — browsable, searchable evidence table
- ✅ **Configurable evidence checklist** — `evidence_checklist.yaml` (purpose, retention, owner), selectable per scan
- ✅ **Purpose and retention metadata mapping** — automatic via Metadata Registry
- ✅ **Per-class precision/recall evaluation** — built-in evaluation page
- ✅ **Missing-metadata and evidence gap report** — dedicated Evidence Gaps view
- ✅ **Final technical report and demonstration** — downloadable JSON reports

---

## 💡 Our Solution — PriVista

**PriVista** (_Privacy + Vista_) is a full-stack web application that automates personal-data discovery and produces a structured privacy evidence inventory.

```
┌───────────────────────────────────────────────────────────────────────┐
│                                                                       │
│   📄 CSV Files   ──┐                                                  │
│                     ├──►  🤖 PII Detection Engine  ──►  📋 Evidence   │
│   🗄️ SQL Database ──┘     (Presidio NLP + Regex)       Inventory     │
│                                                            │          │
│                                                            ▼          │
│                                                    ┌──────────────┐   │
│                                                    │  ✅ Matched   │   │
│                                                    │  ⚠️ Gaps      │   │
│                                                    │  📊 Reports   │   │
│                                                    └──────────────┘   │
│                                                                       │
└───────────────────────────────────────────────────────────────────────┘
```

The system **does not** make legal compliance decisions — it produces **technical evidence** for human reviewers to evaluate.

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| **🔎 Multi-Source Scanning** | Upload CSV files or connect directly to SQLite, PostgreSQL, or MySQL databases |
| **🤖 NLP + Regex Detection** | Microsoft Presidio NLP engine with spaCy NER models, enhanced by custom India-specific regex patterns |
| **📦 5 PII Data Classes** | Name, Email ID, Phone Number, Financial Data, Government ID |
| **📋 Evidence Inventory** | Structured, searchable table of every discovered PII field with metadata |
| **⚠️ Gap Analysis** | Automatically flags fields missing purpose, retention, or owner metadata |
| **⚙️ Configurable Rules** | YAML-driven detection rules with live toggle and real-time test console |
| **📊 Evaluation Metrics** | Per-class precision, recall, F1-score with confusion matrix visualization |
| **📥 Downloadable Reports** | Export evidence inventory, gap register, and rule config as JSON |
| **🎨 Modern Dashboard** | Real-time charts, trend analysis, and compliance score overview |

---

## 🏗️ System Architecture

```mermaid
graph TB
    subgraph Frontend ["🖥️ Frontend — React + Vite"]
        UI[React UI<br/>Dashboard / Scan / Inventory / Gaps / Rules / Evaluation / Reports]
        API_Client[Axios API Client]
        Charts[Recharts<br/>Visualization]
    end

    subgraph Backend ["⚙️ Backend — FastAPI"]
        Router[API Router<br/>/api/*]
        Scanner[Scanner Service<br/>CSV + SQL]
        Detector[Detector Service<br/>Presidio + Regex]
        Registry[Metadata Registry<br/>Purpose & Retention]
        Evaluator[Evaluation Engine<br/>sklearn Metrics]
        Store[In-Memory Store<br/>Inventory + Gaps + Rules]
    end

    subgraph Config ["📁 Configuration"]
        DC[data_classes.yaml]
        Rules[rules.yaml]
        Checklist[evidence_checklist.yaml]
    end

    subgraph Data ["💾 Data Sources"]
        CSV[CSV Files]
        SQLite[SQLite Database]
        PG[PostgreSQL / MySQL]
    end

    UI --> API_Client
    API_Client -->|HTTP REST| Router
    Router --> Scanner
    Scanner --> Detector
    Scanner --> Registry
    Detector --> DC
    Detector --> Rules
    Scanner --> Checklist
    Router --> Evaluator
    Router --> Store
    Scanner -->|reads| CSV
    Scanner -->|queries| SQLite
    Scanner -->|queries| PG
    UI --> Charts
```

### Layered Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│               PRESENTATION LAYER                     │
│   React 19 + Vite 8 + TailwindCSS 4 + Recharts     │
│   Pages: Dashboard │ Scan │ Inventory │ Gaps │      │
│          Rules │ Evaluation │ Reports                │
├─────────────────────────────────────────────────────┤
│                  API LAYER                           │
│   Axios HTTP Client ←──REST──→ FastAPI Router       │
│   Error banners when the backend is unreachable      │
├─────────────────────────────────────────────────────┤
│               SERVICE LAYER                          │
│   Scanner → Detector → Registry → Evaluator         │
│   Background Scan Jobs with Progress Tracking        │
├─────────────────────────────────────────────────────┤
│            CONFIGURATION LAYER                       │
│   data_classes.yaml │ rules.yaml │ checklist.yaml   │
├─────────────────────────────────────────────────────┤
│                DATA LAYER                            │
│   CSV Files │ SQLite │ PostgreSQL │ MySQL            │
│   In-Memory Store (Inventory, Gaps, Rules, Reports) │
└─────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

### Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| **Python** | 3.10+ | Core backend language |
| **FastAPI** | Latest | Async REST API framework with auto-generated OpenAPI docs |
| **Uvicorn** | Latest | ASGI server for running FastAPI |
| **Microsoft Presidio** | Latest | NLP-powered PII detection engine |
| **spaCy** (`en_core_web_lg`) | Latest | Named Entity Recognition (NER) model for detecting names, orgs, etc. |
| **SQLAlchemy** | Latest | SQL database ORM — connection, introspection, and querying |
| **Pandas** | Latest | CSV parsing and tabular data manipulation |
| **scikit-learn** | Latest | Precision, recall, F1 computation for evaluation metrics |
| **NumPy** | Latest | Numerical operations for metric calculations |
| **PyYAML** | Latest | YAML configuration file parsing |
| **Pydantic** | Latest | Request/response schema validation |
| **Faker** | Latest | Synthetic test-data generation (Indian locale) |

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 19.2 | Component-based UI framework |
| **Vite** | 8.3 | Lightning-fast dev server and build tool |
| **TailwindCSS** | 4.3 | Utility-first CSS framework |
| **React Router DOM** | 7.18 | Client-side routing and navigation |
| **Axios** | 1.20 | HTTP client for API communication |
| **Recharts** | 3.10 | Charting library for pie charts, line charts, bar charts |
| **Lucide React** | 1.59 | Modern icon library |
| **OxLint** | 1.81 | Fast JavaScript linter |

### Data Storage & Formats

| Component | Technology |
|-----------|------------|
| **Primary SQL Database** | SQLite (bundled `sample.db`) |
| **External Database Support** | PostgreSQL, MySQL |
| **File Input** | CSV (`.csv`) |
| **Configuration** | YAML (`.yaml`) |
| **Test Data** | 3 test CSVs labelled per column in `ground_truth.csv` |
| **Reports** | JSON export |

### NLP & Detection Stack

| Component | Technology |
|-----------|------------|
| **NLP Engine** | Microsoft Presidio Analyzer |
| **NER Model** | spaCy `en_core_web_lg` (English — large) |
| **Custom Recognizers** | Regex-based pattern recognizers (Aadhaar, PAN, Indian Phone, Bank Account) |
| **Context Boosting** | Column-name context words boost confidence scores |
| **Checksum Algorithms** | Verhoeff (Aadhaar), Luhn (Credit Cards) |

---

## 📂 Project Structure

```
PriVista/
├── backend/
│   ├── app/
│   │   ├── main.py                    # FastAPI app entry point
│   │   ├── api/
│   │   │   └── routes.py              # All REST API endpoints (363 lines)
│   │   ├── core/
│   │   │   └── config.py              # YAML config loader
│   │   ├── models/
│   │   │   └── schemas.py             # Pydantic request/response models
│   │   └── services/
│   │       ├── scanner.py             # CSV + SQL scanning logic
│   │       ├── detector.py            # Presidio NLP + custom regex detection
│   │       ├── registry.py            # Purpose & retention metadata registry
│   │       ├── evaluation.py          # Precision/recall/F1 computation
│   │       └── store.py               # In-memory data store (inventory, gaps, rules)
│   ├── config/
│   │   ├── data_classes.yaml          # 5 PII class → entity mapping
│   │   ├── rules.yaml                 # Custom regex recognizers for Indian PII
│   │   └── evidence_checklist.yaml    # Required evidence attributes
│   ├── data/
│   │   ├── sample.db                  # Seeded SQLite database (20 customers, 15 payments)
│   │   ├── large_test_set.csv         # Evaluation dataset: 100 rows, 16 columns
│   │   ├── synthetic_kyc_payment_test_data.csv      # Evaluation dataset: 50 rows, 8 columns
│   │   ├── synthetic_kyc_payment_test_data (2).csv  # Evaluation dataset: 50 rows, 8 vague column names
│   │   ├── ground_truth.csv           # Answer key: dataset,column,true_class
│   │   └── uploads/                   # Uploaded CSV files (runtime)
│   ├── scripts/
│   │   └── seed_sql_demo.py           # SQLite database seeder script
│   ├── tests/
│   │   └── generate_test_data.py      # Faker-based test data generator
│   └── requirements.txt               # Python dependencies
│
└── frontend/
    ├── index.html                     # HTML entry point
    ├── package.json                   # Node.js dependencies
    ├── vite.config.js                 # Vite + TailwindCSS + React config
    └── src/
        ├── main.jsx                   # React DOM render entry
        ├── App.jsx                    # Root component with routing
        ├── index.css                  # Global TailwindCSS imports
        ├── services/
        │   └── api.js                 # Axios API client
        ├── components/
        │   ├── layout/
        │   │   ├── Sidebar.jsx        # Navigation sidebar
        │   │   └── Topbar.jsx         # Top navigation bar
        │   └── common/
        │       └── MetadataModal.jsx  # Reusable metadata edit modal
        └── pages/
            ├── Dashboard.jsx          # Overview with charts and KPIs
            ├── NewScan.jsx            # CSV upload + SQL connection wizard
            ├── Inventory.jsx          # Full evidence inventory table
            ├── EvidenceGaps.jsx       # Missing metadata gap tracker
            ├── DetectionRules.jsx     # Rule management + test console
            ├── Evaluation.jsx         # Precision/recall/F1 metrics
            └── Reports.jsx            # Report listing and download
```

---

## ⚙️ Core Workflow — How a Scan Works

The following diagram shows the end-to-end flow from data ingestion to evidence inventory:

```mermaid
sequenceDiagram
    participant U as 👤 User
    participant FE as 🖥️ Frontend
    participant API as ⚙️ FastAPI
    participant SC as 🔍 Scanner
    participant DT as 🤖 Detector
    participant RG as 📦 Registry
    participant ST as 💾 Store

    U->>FE: Upload CSV or Enter SQL Config
    FE->>API: POST /api/scan/start
    API->>ST: Create scan job (status: running)
    API-->>FE: Return scanId

    Note over API,ST: Background Task Begins

    API->>SC: scan_csv(path) or scan_sql(conn_str)

    loop For Each Column
        SC->>DT: analyze_column(column_name, sample_values)
        DT->>DT: Presidio NLP analyze + custom regex
        DT-->>SC: {pii_type, data_class, confidence}
    end

    loop For Each Detected Field
        SC->>RG: lookup_metadata(source, field)
        RG-->>SC: {purpose, retention, owner, link}
        SC->>SC: Check evidence checklist
        SC->>SC: Determine status: Matched or Evidence Gap
    end

    SC-->>API: List of evidence dicts
    API->>ST: Populate inventory + evidence_gaps
    API->>ST: Update scan job (status: completed)

    FE->>API: GET /api/scan/{scanId} (polling)
    API-->>FE: {status, progress, logs}

    FE->>API: GET /api/inventory/
    API-->>FE: Full evidence inventory
    FE-->>U: Display results
```

### Step-by-Step Breakdown

| Step | Action | Component |
|------|--------|-----------|
| **1** | User uploads a CSV file or provides SQL connection details | `NewScan.jsx` |
| **2** | Frontend sends `POST /api/scan/start` with source config | `api.js` |
| **3** | Backend creates a background scan job and returns `scanId` | `routes.py` |
| **4** | Scanner reads all columns from the data source | `scanner.py` |
| **5** | For each column, the Detector analyzes sample values using NLP + regex | `detector.py` |
| **6** | Detected PII fields are mapped to one of the 5 data classes | `detector.py` |
| **7** | The Registry looks up purpose and retention metadata for each field | `registry.py` |
| **8** | Missing metadata attributes are identified via the evidence checklist | `scanner.py` |
| **9** | Each field is classified as **Matched** (complete) or **Evidence Gap** (incomplete) | `scanner.py` |
| **10** | Results populate the in-memory inventory and gap stores | `store.py` |
| **11** | Frontend polls scan progress and displays results when complete | `NewScan.jsx` |

---

## 🔬 Detection Pipeline — Deep Dive

```mermaid
flowchart LR
    A[Raw Column Values] --> B[Data Cleaning<br/>Remove nulls, deduplicate<br/>Sample up to 20 unique values]
    B --> C{Presidio NLP Analyzer}
    C --> D[spaCy NER<br/>PERSON entities]
    C --> E[Built-in Recognizers<br/>EMAIL, PHONE, CREDIT_CARD]
    C --> F[Custom India Recognizers<br/>IN_PAN, IN_AADHAAR,<br/>IN_PHONE_NUMBER,<br/>IN_BANK_ACCOUNT]
    D --> G[Entity Score Aggregation]
    E --> G
    F --> G
    G --> H{Share of values matching >= min_match_ratio?}
    H -->|Yes| I[Return PII Type +<br/>Data Class + Confidence]
    H -->|No| J[Return None<br/>Column is clean]
```

### How Detection Works

1. **Value Sampling**: For each column, up to 20 unique non-null values are sampled.

2. **NLP Analysis**: Each value is analyzed by Microsoft Presidio, which combines:
   - **spaCy NER** — detects named entities like `PERSON`
   - **Built-in recognizers** — detects `EMAIL_ADDRESS`, `PHONE_NUMBER`, `CREDIT_CARD`
   - **Custom recognizers** (from `rules.yaml`) — detects India-specific patterns:
     - `IN_PAN` — PAN card: `[A-Z]{5}[0-9]{4}[A-Z]{1}`
     - `IN_AADHAAR` — Aadhaar: `[2-9]{1}[0-9]{3}\s[0-9]{4}\s[0-9]{4}`
     - `IN_PHONE_NUMBER` — Indian mobile: `(\+91[\-\s]?)?[0]?(91)?[789]\d{9}`
     - `IN_BANK_ACCOUNT` — Bank account: `\b[0-9]{9,18}\b`

3. **Context Boosting**: The column name is passed as context to Presidio. If a column named `pan_card` contains `ABCDE1234F`, the confidence score is **boosted** because the word "pan" matches the context keywords.

4. **Threshold**: Only results with a confidence score ≥ **0.50** are accepted.

5. **Class Mapping**: The Presidio entity type is mapped to one of the 5 data classes using `data_classes.yaml`.

---

## 📊 The 5 PII Data Classes

```mermaid
mindmap
  root((PII Data Classes))
    Name
      PERSON entity
      spaCy NER detection
      Examples: Rohan Sharma, Priya Patel
    Email ID
      EMAIL_ADDRESS entity
      Regex pattern matching
      Examples: user@example.com
    Phone Number
      IN_PHONE_NUMBER entity
      Indian mobile format
      Examples: +919876543210
    Financial Data
      CREDIT_CARD entity
      IN_BANK_ACCOUNT entity
      Luhn checksum validation
      Examples: 4111111111111111
    Government ID
      IN_PAN entity
      IN_AADHAAR entity
      Verhoeff checksum
      Examples: ABCDE1234F, 3412 8921 5432
```

| Data Class | Presidio Entities | Detection Method | Sensitivity |
|------------|-------------------|------------------|-------------|
| **Name** | `PERSON` | spaCy NER (Named Entity Recognition) | High |
| **Email ID** | `EMAIL_ADDRESS` | Regex pattern matching | Medium |
| **Phone Number** | `IN_PHONE_NUMBER` | Custom regex + context boosting | Medium |
| **Financial Data** | `CREDIT_CARD`, `IN_BANK_ACCOUNT` | Luhn checksum + regex | Critical |
| **Government ID** | `IN_PAN`, `IN_AADHAAR` | Verhoeff checksum + regex + context | Critical |

---

## 📋 Evidence Inventory & Gap Analysis

### How Evidence Status is Determined

```mermaid
flowchart TD
    A[Detected PII Field] --> B{Lookup Metadata Registry}
    B -->|Found| C[Retrieve purpose, retention, owner]
    B -->|Not Found| D[Set purpose=null, retention=null, owner=null]
    C --> E{Check Evidence Checklist}
    D --> E
    E --> F{All required attributes present?<br/>attributes selected for this scan}
    F -->|Yes| G["✅ Status: Matched"]
    F -->|No| H["⚠️ Status: Evidence Gap"]
    H --> I[Record missing attributes]
    H --> J[Calculate severity:<br/>Financial/Govt ID = Critical<br/>Others = High]
    H --> K[Generate recommendation]
```

### The Evidence Checklist

Defined in `evidence_checklist.yaml`, every discovered PII field must have these 3 attributes:

| Required Attribute | Description |
|--------------------|-------------|
| **purpose** | The declared business purpose for storing this data (e.g., "Identity Verification") |
| **retention** | How long the data will be retained (e.g., "7 Years statutory") |
| **owner** | Team accountable for the field (e.g., "Compliance & Risk"). Optional by default |

Each scan can select which attributes are required (New Scan, step 3). The selection is stored on every record, so later edits are re-checked against the same checklist.

### The Metadata Registry

`config/metadata_registry.yaml` holds declared metadata, matched by exact `(source, field)`:

```yaml
declarations:
  - source: sample.customers        # SQL: <database>.<table>
    field: full_name
    purpose: Identity Verification (KYC)
    retention: 7 Years after account closure
    owner: Compliance & Risk
  - source: large_test_set.csv      # CSV: file name
    field: email
    purpose: Account Notifications
    retention: 2 Years
```

The registry never infers metadata from field names. An undeclared field stays undeclared and becomes an **Evidence Gap**. Metadata a reviewer adds in the UI is saved to `data/declared_metadata.json` and layered on top. Each record shows how its metadata was linked (`Declared in metadata registry`, `Declared by reviewer`, or `No declaration found`).

---

## 📈 Evaluation Engine

The evaluation engine measures how well the detection pipeline classifies PII on three labelled CSV datasets. The answer key is `data/ground_truth.csv`, which gives the true class of every column in each dataset.

### How It Works

```mermaid
flowchart LR
    A["3 test CSVs + ground_truth.csv<br/>32 labelled columns"] --> B[Detector runs<br/>analyze_column on each column]
    B --> C[Predicted class per column<br/>and per sampled value]
    A --> D[True labels extracted]
    C --> E["sklearn metrics<br/>precision_recall_fscore_support"]
    D --> E
    E --> F[Per-class Metrics<br/>Precision / Recall / F1]
    E --> G[Confusion Matrix<br/>TP / FP / FN / TN]
    E --> H[Overall Macro Averages]
```

### Metrics Computed

| Metric | Formula | Description |
|--------|---------|-------------|
| **Precision** | TP / (TP + FP) | What % of detected PII is actually PII? |
| **Recall** | TP / (TP + FN) | What % of actual PII was detected? |
| **F1-Score** | 2 × (P × R) / (P + R) | Harmonic mean of precision and recall |
| **PII vs Non-PII matrix** | TP, FP, FN, TN | Each sampled value counted once (904 total) |
| **Class confusion matrix** | 6×6 | True class vs predicted class, including Non-PII |

Each labelled column is scanned once, with the same code path as the scanner (up to 30 unique values sampled per column):

- **Column level:** the column's predicted class against its true class (32 columns), with per-class precision and recall.
- **Value level:** every sampled value against its column's true class (904 values). A value's prediction is the class it would get if scanned on its own under that column name. This feeds the score cards, per-class chart and confusion matrices.

Micro and macro averages are reported over the 5 classes. Values in Non-PII columns are negatives. Results are cached and recomputed whenever a rule changes (or via **Re-run Evaluation**). Each dataset's score is also shown separately.

Current results with the default rules: value-level micro precision 100%, recall 95.5%, F1 97.7%. Column-level accuracy is 31/32. The miss is the `atm` column in `synthetic_kyc_payment_test_data (2).csv`, which holds bank account numbers under a column name that gives no hint; a 9-18 digit number on its own is indistinguishable from an ID. One name value in its `text` column is also missed by spaCy.

### Test Datasets

| Dataset | Columns | What it covers |
|---------|---------|----------------|
| `large_test_set.csv` | 16 | All 5 classes, mixed phone/card formats, masked cards, and look-alike Non-PII columns (order IDs, invoice numbers, SKUs, cities, plan names) |
| `synthetic_kyc_payment_test_data.csv` | 8 | KYC/payment records with clear column names: name, Aadhaar, PAN, bank account, debit/credit cards, plus Non-PII `Record_ID` and `IFSC_Code` |
| `synthetic_kyc_payment_test_data (2).csv` | 8 | The same kinds of data under vague column names (`text`, `contact`, `identity`, `finance entry`, `atm`, `normal`, `later`), so detection must rely on the values |

To add a dataset, put the CSV in `backend/data/` and add a `dataset,column,true_class` row for each of its columns to `ground_truth.csv`.

---

## ⚙️ Configurable Detection Rules

`config/rules.yaml` is the single source of truth. The scanner, the evaluation and the UI all use the same rules. Every rule maps to exactly one of the 5 classes, and only entities of **enabled** rules are analysed, so nothing outside the 5 classes (dates, locations) is ever reported as PII.

```yaml
settings:
  sample_size: 30          # unique values sampled per column
  min_match_ratio: 0.3     # share of sampled values that must match
  column_name_hints: true  # low-confidence candidate if only the column name matches

rules:
  - id: IN_AADHAAR
    entity: IN_AADHAAR
    data_class: Government ID
    engine: regex                # regex | presidio (built-in recognizer)
    patterns:
      - { name: aadhaar_grouped, regex: "\\b[2-9][0-9]{3}[\\s-][0-9]{4}[\\s-][0-9]{4}\\b", score: 0.85 }
      - { name: aadhaar_plain,   regex: "\\b[2-9][0-9]{11}\\b", score: 0.3 }   # needs column context
    context: [aadhaar, aadhar, uidai, uid]
    column_keywords: [aadhaar, aadhar, uidai]
    min_score: 0.5
    enabled: true
```

| Rule | Entity | Class | Method |
|------|--------|-------|--------|
| Aadhaar Number | `IN_AADHAAR` | Government ID | Regex (4-4-4) + Verhoeff checksum + context |
| PAN Card Number | `IN_PAN` | Government ID | Regex |
| Email Address | `EMAIL_ADDRESS` | Email ID | Presidio + TLD validation |
| Indian Mobile Number | `IN_PHONE_NUMBER` | Phone Number | Regex (+91/0, 6-9 start, 5-5 / 3-3-4 grouping) |
| International Phone | `PHONE_NUMBER` | Phone Number | Presidio + libphonenumber |
| Credit / Debit Card | `CREDIT_CARD` | Financial Data | Presidio + Luhn checksum |
| RuPay Card Number | `IN_RUPAY_CARD` | Financial Data | Regex (60/65/81/82/508) + Luhn checksum |
| Masked Card Number | `MASKED_CARD` | Financial Data | Regex (`XXXX-XXXX-XXXX-1234`) |
| Bank Account Number | `IN_BANK_ACCOUNT` | Financial Data | Weak regex, needs column context |
| Person Name | `PERSON` | Name | spaCy NER + plausibility check (no digits / masks) |

**Negative column keywords.** A rule can list `negative_column_keywords`. When the column name contains one, that rule is skipped for the column, so a phone-shaped `order_id`, a PAN-shaped `sku` or a `plan_name` column is not reported as personal data.

**Column decision.** A column gets the class whose rules match the largest share of sampled values (ratio × mean score), provided at least `min_match_ratio` of the values match. Each finding records the rule, values matched / sampled, mean confidence, whether a column-name context boost applied, and **masked** sample values. Raw values are never stored.

**In the UI** you can toggle rules, add custom regex rules (validated, persisted in `data/rules_state.json`), delete custom rules, and run the real detector on any text in the Rule Sandbox, optionally with a simulated column name for context.

---

## 🌐 API Reference

### Scan Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/scan/upload` | Upload a CSV (max 50 MB, validated); returns `uploadId` |
| `POST` | `/api/scan/test-connection` | Test SQLite / PostgreSQL / MySQL connectivity; lists tables |
| `POST` | `/api/scan/start` | Start a background scan (`sourceType`: `csv` or `sql`, `checklist`) |
| `GET` | `/api/scan/{scanId}` | Poll status, progress, real per-table/column logs, summary |
| `GET` | `/api/scan/{scanId}/results` | Records produced by that scan |
| `GET` | `/api/scan/history` | Recent scans (feeds the dashboard trend and notifications) |
| `POST` | `/api/scan/csv`, `/api/scan/sql` | Synchronous scans for scripting |

### Inventory & Evidence Gaps

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/inventory/` | All scanned fields with detection evidence and metadata |
| `PATCH` | `/api/inventory/{id}` | Set `purpose` / `retention` / `owner` / `sensitivity`, or `review_decision` (`confirmed`, `non_pii`, `reset`) |
| `DELETE` | `/api/inventory/{id}` | Delete a record (Non-PII only; PII evidence returns 403) |
| `POST` | `/api/inventory/reset?confirm=true` | Clear inventory and scan history |
| `GET` | `/api/evidence-gaps/` | Gaps derived live from the inventory, sorted by severity |
| `POST` | `/api/evidence-gaps/{gapId}/resolve` | Add missing metadata (also saved as a reviewer declaration) |

### Rules, Config & Evaluation

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` / `POST` | `/api/rules/` | List rules / create a validated custom regex rule |
| `POST` | `/api/rules/{id}/toggle` | Enable or disable a rule (affects scans and evaluation) |
| `DELETE` | `/api/rules/{id}` | Delete a custom rule (built-in rules: 403) |
| `POST` | `/api/rules/test` | Run the real detector on sandbox text |
| `GET` | `/api/config/checklist`, `/api/config/data-classes` | Checklist attributes and the 5 classes |
| `GET` | `/api/evaluation/?refresh=false` | Cached value-level and column-level evaluation |
| `POST` | `/api/evaluate` | Metrics for arbitrary `true_labels` / `predicted_labels` |

### Dashboard & Reports

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/dashboard/summary` | KPIs computed from the inventory (PII only, Non-PII excluded) |
| `GET` | `/api/dashboard/charts` | PII by class, plus inventory/gap totals after each scan |
| `GET` | `/api/reports/` | Report catalog with live scores |
| `GET` | `/api/reports/{id}/download?format=pdf\|json` | `evidence_manifest` (final technical report), `rep-001`…`rep-004` |

---

## 🎨 Frontend Pages

| Page | Route | Description |
|------|-------|-------------|
| **Dashboard** | `/` | KPI cards, PII distribution pie chart, discovery trend line chart, recent gaps table |
| **New Scan** | `/scan` | CSV upload (drag & drop) + SQL connection wizard with live test |
| **Inventory** | `/inventory` | Searchable, filterable evidence inventory table with inline editing |
| **Evidence Gaps** | `/gaps` | Gap tracker with severity badges and resolve workflow |
| **Detection Rules** | `/rules` | Rule listing with enable/disable toggles, create new rules, test console |
| **Evaluation** | `/evaluation` | Precision/recall/F1 metrics, per-class breakdown, confusion matrix |
| **Reports** | `/reports` | Report listing with download functionality |

### UI Components

| Component | File | Purpose |
|-----------|------|---------|
| `Sidebar` | `components/layout/Sidebar.jsx` | Navigation sidebar with route links |
| `Topbar` | `components/layout/Topbar.jsx` | Top bar with search and actions |
| `MetadataModal` | `components/common/MetadataModal.jsx` | Reusable modal for editing field metadata |

---

## 🚀 Getting Started

### Prerequisites

- **Python** 3.10 or higher
- **Node.js** 18 or higher
- **npm** 9 or higher

### 1. Clone the Repository

```bash
git clone https://github.com/your-repo/PriVista.git
cd PriVista
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Download spaCy language model
python -m spacy download en_core_web_lg

# Seed the demo SQLite database (optional)
python scripts/seed_sql_demo.py

# Generate test data (optional)
python tests/generate_test_data.py

# Start the backend server
uvicorn app.main:app --reload --port 8000
```

The backend API will be available at `http://localhost:8000`.
Interactive API docs at `http://localhost:8000/docs`.

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be available at `http://localhost:5173`.

### 4. Environment Variables

Create a `.env` file in `frontend/`:

```env
VITE_API_URL=http://localhost:8000/api
```

The frontend always talks to the real backend. If the backend is unreachable, every page shows an error banner instead of silently displaying mock data.

### 5. Demo Walkthrough

1. **New Scan → SQLite → `data/sample.db` → Test Connection → Launch Scan.** 7 personal-data candidates and 2 evidence gaps (`payments.account_number` has no declaration, `customers.pan` has no retention).
2. **New Scan → Upload CSV → `data/large_test_set.csv`.** Enable *Data Owner* in the checklist to see how the configurable checklist creates extra gaps.
3. **Evidence Gaps → Review & Add Metadata.** The declaration is saved to `data/declared_metadata.json`, so re-scanning the same source links it automatically.
4. **Detection Rules →** disable a rule or add a custom one, then **Evaluation → Re-run** to see the per-class precision/recall change.
5. **Reports → Final Technical Evidence Report (PDF).**

To start over: **Inventory → Reset** (or `POST /api/inventory/reset?confirm=true`).

### Configuration Files

| File | Purpose |
|------|---------|
| `config/rules.yaml` | Detection rules: regex patterns, context words, column keywords, min confidence, enabled flag, sampling settings |
| `config/data_classes.yaml` | The 5 data classes and their handling tier (used for gap severity) |
| `config/evidence_checklist.yaml` | Checklist attributes (purpose, retention, owner) and which are required by default |
| `config/metadata_registry.yaml` | Declared purpose / retention / owner per `(source, field)`. SQL source = `<db>.<table>`, CSV source = file name |

Runtime state (gitignored): `data/store_state.json` (inventory and scan history), `data/rules_state.json` (rule toggles and custom rules), `data/declared_metadata.json` (reviewer declarations).

> ⚠️ The API has no authentication. It is meant for local use on synthetic data; CORS only allows `http://localhost:5173` by default (override with `PRIVISTA_CORS_ORIGINS`).

---

## 📦 Data Files & Seed Scripts

| File | Description |
|------|-------------|
| `data/sample.db` | Pre-seeded SQLite database with 3 tables: `customers` (20 rows), `payments` (15 rows), `system_logs` (25 rows) |
| `data/large_test_set.csv` | 100-row synthetic CSV generated with Faker (Indian locale), 16 columns. Evaluation dataset |
| `data/synthetic_kyc_payment_test_data.csv` | 50-row synthetic KYC/payment CSV, 8 columns. Evaluation dataset |
| `data/synthetic_kyc_payment_test_data (2).csv` | 50-row synthetic KYC/payment CSV with vague column names, 8 columns. Evaluation dataset |
| `data/ground_truth.csv` | Answer key (`dataset,column,true_class`) for all three evaluation datasets |
| `data/labelled_test_set.csv`, `data/hard_cases_test_set.csv` | Earlier value-level test sets. Kept on disk but no longer used by the evaluation |
| `scripts/seed_sql_demo.py` | Python script that creates and populates `sample.db` with realistic Indian PII data |
| `tests/generate_test_data.py` | Faker-based generator for synthetic test datasets |

### SQLite Demo Database Schema

```mermaid
erDiagram
    customers {
        int customer_id PK
        text full_name
        text email
        text phone
        text aadhaar
        text pan
        text address
    }
    payments {
        int payment_id PK
        int customer_id FK
        text credit_card
        text account_number
        real amount
    }
    system_logs {
        int log_id PK
        text event_type
        text message
        text created_at
    }
    customers ||--o{ payments : "has"
```

---

<p align="center">
  <strong>PriVista</strong> — <em>Turning data discovery into privacy evidence, one scan at a time.</em>
</p>
