<div align="center">

# 🛡️ PriVista SparkX
### Personal-Data Discovery & Privacy Evidence Inventory

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org/)
[![Presidio](https://img.shields.io/badge/Presidio-NLP-blue?style=for-the-badge&logo=microsoft)](https://microsoft.github.io/presidio/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Hackathon](https://img.shields.io/badge/Category-Cybersecurity-red?style=for-the-badge)](#)

**Built for PS-019 | A technical scanner that discovers PII, maps it to declared purposes, and flags missing evidence — without making legal verdicts.**

</div>

---

## 📖 Table of Contents
1. [The Problem](#-the-problem)
2. [The Solution](#-the-solution)
3. [The 5 Target Data Classes (India)](#-the-5-target-data-classes-india)
4. [System Architecture & Workflow](#-system-architecture--workflow)
5. [Tech Stack](#-tech-stack)
6. [How It Works (Example)](#-how-it-works-example)
7. [Hackathon Deliverables](#-hackathon-deliverables)
8. [Installation & Setup](#-installation--setup)
9. [Important Disclaimer](#-important-disclaimer)

---

## 🚨 The Problem
Modern enterprises store vast amounts of Personal Identifiable Information (PII) across unindexed databases, CSVs, and legacy systems. Under frameworks like the **India DPDP Act 2023** and **EU GDPR**, organizations must know:
1. **What** personal data they hold.
2. **Why** they hold it (Lawful Purpose).
3. **How long** they hold it (Retention Schedule).

Over time, data sprawls, and organizations lose track of this metadata. This creates massive compliance risks. Manual auditing is impossible at scale, and automated tools often cross the line into making unauthorized legal judgments.

---

## 💡 The Solution
**PriVista SparkX** is an automated, AI-powered discovery engine that scans structured data (CSV and SQL databases) to identify PII. 

Instead of making legal verdicts, PriVista produces a **Technical Evidence Inventory**. It links discovered fields to an underlying metadata registry (purposes and retention schedules). If it finds a PII field without metadata, it automatically generates an **Evidence Gap** alert for human review.

> **Core Philosophy:** Technical Evidence \(\neq\) Legal Interpretation. We flag missing data; we do not determine lawful basis.

---

## 🇮🇳 The 5 Target Data Classes (India)
Unlike generic scanners, PriVista is hyper-tuned for the Indian data landscape. It recognizes 5 exact classes using regex, NLP, and context-aware checksums.

| Data Class | Description | Example Format | Detection Method |
| :--- | :--- | :--- | :--- |
| **Name** | Full names of individuals | *Rohan Sharma* | spaCy NER (`PERSON`) |
| **Email ID** | Standard email addresses | *rohan.s@example.com* | Regex Pattern |
| **Phone Number**| Indian mobile numbers | *+91 9876543210* | Regex + `libphonenumber` |
| **Financial Data**| Cards and Bank Accounts | *4111 2222 3333 4444* | Luhn Checksum + Regex |
| **Government ID** | Aadhaar & PAN Cards | *ABCDE1234F* / *XXXX XXXX 1234* | Verhoeff Checksum + Regex |

---

## ⚙️ System Architecture & Workflow

PriVista operates on a modern decoupled architecture. The FastAPI backend handles heavy NLP lifting, while the React frontend provides a dashboard for compliance officers.

```mermaid
graph TD
    A[User] -->|Uploads CSV or connects SQL| B(React Frontend)
    B -->|API Request| C(FastAPI Backend)
    
    subgraph "Discovery Engine"
        C --> D{Data Source Type?}
        D -->|CSV| E[Pandas Dataframe]
        D -->|SQL| F[SQLAlchemy Inspector]
        
        E --> G[Presidio NLP + Regex Engine]
        F --> G
        
        G -->|Analyzes Sample Rows| H[PII Classifier]
    end
    
    subgraph "Evidence Linking"
        H --> I[Metadata Registry Lookup]
        I --> J{Missing Purpose/Retention?}
        J -->|Yes| K[Generate Evidence Gap]
        J -->|No| L[Mark as Matched]
    end
    
    K --> M[(In-Memory Store)]
    L --> M
    
    M -->|Return Results| B
    B -->|Render Dashboard & Inventory| A
