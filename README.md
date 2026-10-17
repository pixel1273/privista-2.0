<p align="center">
  <h1 align="center">🔒 PriVista</h1>
  <p align="center">
    <strong>Personal‑Data Discovery & Privacy Evidence Inventory</strong>
  </p>
  <p align="center">
    <a href="#-features"><img src="https://img.shields.io/badge/Status-Prototype-blueviolet?style=for-the-badge" alt="Status"></a>
    <a href="#-tech-stack"><img src="https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python"></a>
    <a href="#-tech-stack"><img src="https://img.shields.io/badge/Streamlit-Frontend-FF4B4B?style=for-the-badge&logo=streamlit&logoColor=white" alt="Streamlit"></a>
    <a href="#-tech-stack"><img src="https://img.shields.io/badge/SQLite-Database-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite"></a>
    <a href="#license"><img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License"></a>
  </p>
</p>

---

> **Hackathon:** AIORI 3 Hackathon &nbsp;|&nbsp; **Category:** Cybersecurity &nbsp;|&nbsp; **Problem Statement:** PS‑019

---

## 📖 Table of Contents

- [Problem Statement](#-problem-statement)
- [Our Solution](#-our-solution)
- [Key Features](#-key-features)
- [Solution Architecture](#-solution-architecture)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Installation & Setup](#-installation--setup)
- [Usage](#-usage)
- [Data Classes](#-data-classes)
- [Evaluation Metrics](#-evaluation-metrics)
- [Deliverables](#-deliverables)
- [Disclaimer](#%EF%B8%8F-disclaimer)
- [License](#license)

---

## 🔍 Problem Statement

Modern data‑protection frameworks (GDPR, DPDPA, etc.) require organizations to **identify stored Personally Identifiable Information (PII)** and link it to declared purposes and retention schedules. In practice, personal‑data fields silently accumulate across unindexed database tables and sprawling spreadsheets — **without clear documentation, purpose mapping, or retention metadata**.

### The Challenge (PS‑019)

> Build a scanner that inspects synthetic CSV files and a structured SQL database, identifies candidate personal‑data fields across **five predefined data classes**, links discoveries to declared business purposes and retention metadata, and produces a **technical evidence inventory** for human review — all while clearly distinguishing technical evidence from legal interpretation.

---

## 💡 Our Solution

**PriVista** (Privacy + Vista) is an end‑to‑end **Personal‑Data Discovery & Privacy Evidence Inventory** tool built entirely in Python. It automates the tedious process of finding, classifying, and cataloging PII across heterogeneous data sources.

### How It Works

```
┌──────────────┐     ┌──────────────────┐     ┌───────────────────┐     ┌──────────────────┐
│  Data Sources │────▶│  PII Scanner &   │────▶│  Purpose &        │────▶│  Evidence        │
│  (CSV + SQL)  │     │  Classification  │     │  Retention Linker │     │  Inventory &     │
└──────────────┘     └──────────────────┘     └───────────────────┘     │  Dashboard       │
                                                                        └──────────────────┘
```

1. **Ingest** — Reads CSV files and connects to a structured SQLite database.
2. **Scan & Classify** — Applies configurable rule‑based detection (regex patterns, column‑name heuristics, data‑sampling validators) to identify candidate PII fields across five data classes.
3. **Link Metadata** — Maps each discovered field to declared business purposes and retention schedules from a configurable metadata registry.
4. **Flag Gaps** — Highlights fields with **missing purpose** or **missing retention** information.
5. **Evaluate** — Computes **per‑class precision and recall** against a manually labelled ground‑truth test set.
6. **Report** — Generates a structured, human‑reviewable evidence inventory with an interactive Streamlit dashboard.

> [!IMPORTANT]
> PriVista is a **technical evidence tool**. It does **not** make legal compliance decisions, lawful‑basis determinations, or universal data‑flow inferences. All outputs are intended for human review by privacy professionals.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| **Multi‑Source Scanning** | Supports CSV files and SQLite databases as input data sources |
| **5 PII Data Classes** | Detects financial info, emails, phone numbers, addresses, and national IDs |
| **Configurable Rule Engine** | YAML/JSON‑driven detection rules — easily add or modify patterns without touching code |
| **Purpose & Retention Linking** | Maps each discovered field to its declared business purpose and retention period |
| **Missing‑Metadata Flagging** | Automatically flags fields lacking purpose or retention documentation |
| **Per‑Class Precision & Recall** | Evaluates scanner accuracy against a manually labelled ground‑truth set |
| **Evidence Gap Report** | Generates a structured gap analysis highlighting undocumented PII fields |
| **Interactive Dashboard** | Streamlit‑powered frontend for visual exploration, filtering, and export |
| **Technical ≠ Legal** | Clear separation — outputs are technical evidence, not legal advice |

---

## 🏗 Solution Architecture

```mermaid
flowchart TB
    subgraph Input["📂 Data Sources"]
        CSV["CSV Files"]
        SQL["SQLite Database"]
    end

    subgraph Engine["⚙️ Detection Engine"]
        Parser["Data Parser\n(Pandas + SQLAlchemy)"]
        Rules["Rule Engine\n(Regex + Heuristics)"]
        Classifier["PII Classifier\n(5 Data Classes)"]
    end

    subgraph Metadata["📋 Metadata Layer"]
        Registry["Purpose & Retention\nMetadata Registry"]
        Linker["Metadata Linker"]
        Flagger["Gap Flagger"]
    end

    subgraph Output["📊 Output & Reporting"]
        Inventory["Evidence Inventory\n(JSON / CSV)"]
        Eval["Precision & Recall\nEvaluator"]
        Dashboard["Streamlit Dashboard"]
    end

    CSV --> Parser
    SQL --> Parser
    Parser --> Rules
    Rules --> Classifier
    Classifier --> Linker
    Registry --> Linker
    Linker --> Flagger
    Flagger --> Inventory
    Inventory --> Eval
    Inventory --> Dashboard
```

---

## 🛠 Tech Stack

PriVista is built as a **full‑stack Python application** — from backend scanning logic to the interactive frontend dashboard.

### Core Language

| Component | Technology | Purpose |
|---|---|---|
| **Language** | **Python 3.10+** | Single language across the entire stack |

### Frontend (UI & Visualization)

| Component | Technology | Purpose |
|---|---|---|
| **Dashboard UI** | **[Streamlit](https://streamlit.io/)** | Interactive web‑based dashboard — tables, filters, charts, and export — entirely in Python |
| **Charts & Graphs** | **[Plotly](https://plotly.com/python/)** | Rich, interactive visualizations for precision/recall metrics, PII distribution, and gap analysis |
| **Data Tables** | **[Streamlit‑Aggrid](https://github.com/PablocFonseca/streamlit-aggrid)** | Sortable, filterable, paginated data grids for the evidence inventory |

### Backend (Scanning & Processing)

| Component | Technology | Purpose |
|---|---|---|
| **Data Ingestion** | **[Pandas](https://pandas.pydata.org/)** | High‑performance CSV parsing, data sampling, and column‑level analysis |
| **SQL Connectivity** | **[SQLAlchemy](https://www.sqlalchemy.org/)** | ORM‑based connection to SQLite; schema introspection and query execution |
| **SQL Database** | **[SQLite](https://www.sqlite.org/)** | Lightweight, file‑based relational database — no server setup required |
| **Pattern Matching** | **Python `re` (Regex)** | Configurable regular expressions for PII pattern detection (emails, phones, IDs) |
| **Rule Configuration** | **YAML / JSON** | Externalized, human‑readable detection rules — modify without code changes |

### Evaluation & Metrics

| Component | Technology | Purpose |
|---|---|---|
| **Metrics Engine** | **[scikit‑learn](https://scikit-learn.org/)** | Per‑class precision, recall, F1‑score computation and classification reports |
| **Ground Truth** | **Manual CSV Labels** | Manually labelled test set for evaluation against scanner output |

### Utilities & DevOps

| Component | Technology | Purpose |
|---|---|---|
| **Config Management** | **[PyYAML](https://pyyaml.org/)** | YAML config parsing for detection rules and metadata registry |
| **CLI Interface** | **[Click](https://click.palletsprojects.com/)** | Optional command‑line interface for headless/batch scanning |
| **Logging** | **Python `logging`** | Structured logging across all modules |
| **Environment** | **[python‑dotenv](https://github.com/theskumar/python-dotenv)** | Environment variable management for configuration |
| **Package Management** | **[pip](https://pip.pypa.io/) + `requirements.txt`** | Dependency management |

### Why Python for Frontend?

> **Streamlit** enables building production‑quality, interactive web dashboards **entirely in Python** — no HTML, CSS, or JavaScript required. This is ideal for PriVista because:
> - **Single‑language stack** — the entire team works in Python, reducing context‑switching.
> - **Data‑native** — Streamlit is built for data applications with first‑class Pandas/Plotly integration.
> - **Rapid prototyping** — Build a polished dashboard in hours, not days — perfect for hackathons.
> - **Interactive widgets** — Filters, sliders, file uploaders, and download buttons out of the box.

---

## 📁 Project Structure

```
PriVista/
├── app.py                     # Streamlit dashboard entry point
├── requirements.txt           # Python dependencies
├── README.md                  # Project documentation (this file)
│
├── config/                    # Configuration files
│   ├── detection_rules.yaml   # PII detection patterns & heuristics
│   ├── metadata_registry.yaml # Purpose & retention metadata mappings
│   └── settings.yaml          # General application settings
│
├── src/                       # Core application source code
│   ├── __init__.py
│   ├── scanner/               # PII scanning engine
│   │   ├── __init__.py
│   │   ├── csv_scanner.py     # CSV file ingestion & scanning
│   │   ├── sql_scanner.py     # SQLite database introspection & scanning
│   │   ├── rule_engine.py     # Configurable rule‑based PII detection
│   │   └── classifier.py     # Data class classification logic
│   │
│   ├── metadata/              # Metadata linking layer
│   │   ├── __init__.py
│   │   ├── linker.py          # Purpose & retention metadata mapper
│   │   └── gap_detector.py    # Missing metadata flagger
│   │
│   ├── evaluation/            # Precision & recall evaluation
│   │   ├── __init__.py
│   │   └── metrics.py         # Per‑class precision, recall, F1 computation
│   │
│   └── reporting/             # Evidence inventory generation
│       ├── __init__.py
│       ├── inventory.py       # Structured inventory builder
│       └── exporter.py        # JSON / CSV export utilities
│
├── data/                      # Sample & test data
│   ├── synthetic/             # Synthetic CSV files for scanning
│   ├── database/              # SQLite database file(s)
│   └── ground_truth/          # Manually labelled test set for evaluation
│
├── tests/                     # Unit & integration tests
│   ├── test_scanner.py
│   ├── test_linker.py
│   └── test_metrics.py
│
└── docs/                      # Documentation & reports
    ├── technical_report.md    # Final technical report
    └── pseudocode.md          # Pseudocode snippet for demonstration
```

---

## 🚀 Installation & Setup

### Prerequisites

- **Python 3.10** or higher
- **pip** (Python package manager)
- **Git**

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/PriVista.git
cd PriVista

# 2. Create a virtual environment
python -m venv venv

# 3. Activate the virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# 4. Install dependencies
pip install -r requirements.txt

# 5. Launch the Streamlit dashboard
streamlit run app.py
```

The dashboard will open automatically at `http://localhost:8501`.

---

## 🖥 Usage

### Interactive Dashboard (Streamlit)

```bash
streamlit run app.py
```

From the dashboard, you can:

1. **Upload CSV files** or connect to a SQLite database
2. **Run the PII scanner** with configurable detection rules
3. **View discovered PII fields** categorized by data class
4. **Inspect purpose & retention metadata** linked to each field
5. **Review flagged gaps** where metadata is missing
6. **Examine precision & recall metrics** per data class
7. **Export the evidence inventory** as JSON or CSV

### Command‑Line Interface (Optional)

```bash
# Scan CSV files
python -m src.scanner --input data/synthetic/ --output results/inventory.json

# Scan SQLite database
python -m src.scanner --db data/database/sample.db --output results/inventory.json

# Evaluate against ground truth
python -m src.evaluation.metrics --predictions results/inventory.json --ground-truth data/ground_truth/labels.csv
```

---

## 🏷 Data Classes

PriVista detects candidate PII fields across **five predefined data classes**:

| # | Data Class | Examples | Detection Methods |
|---|---|---|---|
| 1 | **Financial Information** | Bank account no., credit/debit card no., UPI ID, IFSC code | Regex patterns, Luhn checksum, format validation |
| 2 | **Email Addresses** | user@example.com | Regex pattern matching, format validation |
| 3 | **Phone Numbers** | +91‑9876543210, (555) 123‑4567 | Regex patterns, digit‑length heuristics |
| 4 | **Physical Addresses** | Street, city, state, ZIP/PIN code | Column‑name heuristics, keyword matching |
| 5 | **National Identifiers** | Aadhaar, PAN, SSN, Passport No. | Regex patterns, checksum validation |

> [!NOTE]
> Detection rules are fully configurable via `config/detection_rules.yaml`. You can add new patterns, modify thresholds, or extend to additional data classes without changing source code.

---

## 📈 Evaluation Metrics

PriVista evaluates scanner accuracy using a **manually labelled ground‑truth test set** and reports:

| Metric | Description |
|---|---|
| **Precision** (per class) | Of all fields the scanner flagged as a given data class, how many were correct? |
| **Recall** (per class) | Of all actual PII fields of a given class, how many did the scanner find? |
| **F1‑Score** (per class) | Harmonic mean of precision and recall — balanced accuracy measure |
| **Confusion Matrix** | Visual breakdown of true positives, false positives, and false negatives per class |

Metrics are displayed interactively on the Streamlit dashboard with Plotly charts and are also exportable as part of the evidence inventory.

---

## 📦 Deliverables

As required by PS‑019, PriVista delivers:

| # | Deliverable | Description |
|---|---|---|
| 1 | **Personal‑Data Discovery Scanner** | Configurable rule‑based PII detection engine |
| 2 | **Structured Data Inventory** | Machine‑readable JSON/CSV evidence inventory |
| 3 | **Configurable Evidence Checklist** | YAML‑driven detection rules and metadata registry |
| 4 | **Purpose & Retention Mapping** | Metadata linker with gap detection |
| 5 | **Per‑Class Precision & Recall** | Evaluation against manually labelled ground truth |
| 6 | **Missing‑Metadata & Gap Report** | Flagged fields with incomplete documentation |
| 7 | **Technical Report** | Final documentation with methodology and results |
| 8 | **Demonstration with Pseudocode** | Working prototype demo and pseudocode snippet |

---

## ⚖️ Disclaimer

> [!CAUTION]
> **PriVista is a technical evidence tool — NOT a legal compliance solution.**
>
> - It **identifies candidate** personal‑data fields based on configurable heuristics and patterns.
> - It **does not** make legal compliance decisions, lawful‑basis determinations, or universal data‑flow inferences.
> - All scanner outputs are **technical evidence** intended for review by qualified privacy professionals.
> - The tool works with **synthetic data** for demonstration purposes.
> - No real personal data is collected, processed, or stored by this tool.

---

## 🤝 Contributing

This project was built for the **AIORI 3 Hackathon**. Contributions, suggestions, and feedback are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m 'Add your feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Built with ❤️ for <strong>AIORI 3 Hackathon</strong> — Cybersecurity Track
</p>
