import pandas as pd
from typing import Optional
from sqlalchemy import create_engine, inspect, text
from app.services.detector import analyze_column
from app.services.registry import lookup_metadata
from app.core.config import EVIDENCE_CHECKLIST_CONFIG

REQUIRED_ATTRS = EVIDENCE_CHECKLIST_CONFIG["required_attributes"]


def scan_csv(file_path: str, required_attrs: Optional[list[str]] = None) -> list[dict]:
    """Reads a CSV, scans columns, and returns detected personal data evidence dicts."""
    if required_attrs is None:
        required_attrs = REQUIRED_ATTRS
    evidence_list = []

    try:
        df = pd.read_csv(file_path)
    except Exception as e:
        print(f"Error reading CSV: {e}")
        return evidence_list

    for column in df.columns:
        values = df[column].dropna().astype(str).tolist()
        result = analyze_column(column, values)

        if not result:
            # Field not recognized by any detection rule → classify as Non-PII
            evidence_list.append({
                "field": column,
                "class": "Non-PII",
                "source": file_path,
                "purpose": "N/A",
                "retention": "N/A",
                "department": "N/A",
                "sensitivity": "None",
                "encryption": "N/A",
                "status": "Non-PII",
                "pii_type": "NONE",
                "confidence": 0.0,
                "missing_attributes": [],
            })
            continue

        meta = lookup_metadata(file_path, column)
        missing = [k for k in required_attrs if not meta.get(k)]

        evidence_list.append({
            "field": column,
            "class": result["data_class"],
            "source": file_path,
            "purpose": meta["purpose"],
            "retention": meta["retention"],
            "department": meta["department"],
            "sensitivity": "High" if result["data_class"] in ("Financial Data", "Government ID") else "Medium",
            "encryption": "AES-256 GCM",
            "status": "Matched" if meta["purpose"] and meta["retention"] and meta["department"] else "Evidence Gap",
            "pii_type": result["pii_type"],
            "confidence": result["confidence"],
            "missing_attributes": [k for k in REQUIRED_ATTRS if not meta.get(k)],
        })

    return evidence_list


def scan_sql(connection_string: str, required_attrs: Optional[list[str]] = None) -> list[dict]:
    """Connects to a SQL DB, scans columns, and returns detected personal data evidence dicts."""
    if required_attrs is None:
        required_attrs = REQUIRED_ATTRS
    evidence_list = []

    try:
        engine = create_engine(connection_string)
        inspector = inspect(engine)
        table_names = inspector.get_table_names()
    except Exception as e:
        print(f"Error connecting to SQL DB: {e}")
        return evidence_list

    for table in table_names:
        try:
            columns = inspector.get_columns(table)
        except Exception:
            continue

        for col in columns:
            col_name = col["name"]

            values = []
            try:
                with engine.connect() as conn:
                    query = text(f'SELECT "{col_name}" FROM "{table}" LIMIT 50')
                    result_rows = conn.execute(query)
                    values = [str(row[0]) for row in result_rows if row[0] is not None]
            except Exception:
                continue

            result = analyze_column(col_name, values)
            source = f"{table}.{col_name}"

            if not result:
                # Field not recognized by any detection rule → classify as Non-PII
                evidence_list.append({
                    "field": col_name,
                    "class": "Non-PII",
                    "source": source,
                    "purpose": "N/A",
                    "retention": "N/A",
                    "department": "N/A",
                    "sensitivity": "None",
                    "encryption": "N/A",
                    "status": "Non-PII",
                    "pii_type": "NONE",
                    "confidence": 0.0,
                    "missing_attributes": [],
                })
                continue

            meta = lookup_metadata(source, col_name)
            missing = [k for k in required_attrs if not meta.get(k)]

            evidence_list.append({
                "field": col_name,
                "class": result["data_class"],
                "source": source,
                "purpose": meta["purpose"],
                "retention": meta["retention"],
                "department": meta["department"],
                "sensitivity": "High" if result["data_class"] in ("Financial Data", "Government ID") else "Medium",
                "encryption": "AES-256 GCM",
               "status": "Matched" if meta["purpose"] and meta["retention"] and meta["department"] else "Evidence Gap",
                "pii_type": result["pii_type"],
                "confidence": result["confidence"],
                "missing_attributes": [k for k in REQUIRED_ATTRS if not meta.get(k)],
            })

    return evidence_list