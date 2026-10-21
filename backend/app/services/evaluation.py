# app/services/evaluation.py
"""
Evaluation of the detector against manually labelled test data.

1. Value-level:  data/labelled_test_set.csv  (text,label)  - one value per row
2. Column-level: data/large_test_set.csv + data/ground_truth.csv (column,true_class)
                 - exercises the same code path the scanner uses

Per-class precision / recall / F1 are computed over the 5 predefined classes.
"Non-PII" rows act as negatives: predicting a class for them is a false positive.
"""
import threading
import time
from pathlib import Path
from typing import Any, Dict, List, Optional

import pandas as pd
from sklearn.metrics import precision_recall_fscore_support

from app.core.config import (
    COLUMN_GROUND_TRUTH,
    COLUMN_TEST_SET,
    DATA_CLASSES,
    LABELLED_TEST_SET,
    NON_PII,
)
from app.services.detector import analyze_column, rules_version

_LABEL_ALIASES = {
    "name": "Name", "person": "Name",
    "email": "Email ID", "email id": "Email ID", "email_address": "Email ID",
    "phone": "Phone Number", "phone number": "Phone Number", "mobile": "Phone Number",
    "financial": "Financial Data", "financial data": "Financial Data",
    "government id": "Government ID", "gov id": "Government ID", "govt id": "Government ID",
    "unknown": NON_PII, "non-pii": NON_PII, "none": NON_PII, "": NON_PII,
}

_cache: Dict[str, Any] = {"version": None, "result": None}
_cache_lock = threading.Lock()


def normalise_label(label: Any) -> str:
    s = str(label if label is not None else "").strip()
    if s in DATA_CLASSES:
        return s
    return _LABEL_ALIASES.get(s.lower(), NON_PII)


def _pct(x: float) -> float:
    return round(float(x) * 100, 1)


def compute_metrics(true_labels: List[str], predicted_labels: List[str]) -> Dict[str, Any]:
    """Per-class and averaged metrics over the 5 data classes (Non-PII = negative class)."""
    precision, recall, f1, support = precision_recall_fscore_support(
        true_labels, predicted_labels, labels=DATA_CLASSES, average=None, zero_division=0
    )
    categories = []
    for i, cls in enumerate(DATA_CLASSES):
        tp = sum(1 for t, p in zip(true_labels, predicted_labels) if t == cls and p == cls)
        fp = sum(1 for t, p in zip(true_labels, predicted_labels) if t != cls and p == cls)
        fn = sum(1 for t, p in zip(true_labels, predicted_labels) if t == cls and p != cls)
        categories.append({
            "name": cls,
            "precision": _pct(precision[i]),
            "recall": _pct(recall[i]),
            "f1": _pct(f1[i]),
            "support": int(support[i]),
            "tp": tp, "fp": fp, "fn": fn,
        })

    micro_p, micro_r, micro_f1, _ = precision_recall_fscore_support(
        true_labels, predicted_labels, labels=DATA_CLASSES, average="micro", zero_division=0
    )
    macro_p, macro_r, macro_f1, _ = precision_recall_fscore_support(
        true_labels, predicted_labels, labels=DATA_CLASSES, average="macro", zero_division=0
    )

    # Binary "is this personal data?" view - each sample counted exactly once.
    def is_pii(x: str) -> bool:
        return x != NON_PII

    binary = {
        "true_positive": sum(1 for t, p in zip(true_labels, predicted_labels) if is_pii(t) and is_pii(p)),
        "false_positive": sum(1 for t, p in zip(true_labels, predicted_labels) if not is_pii(t) and is_pii(p)),
        "false_negative": sum(1 for t, p in zip(true_labels, predicted_labels) if is_pii(t) and not is_pii(p)),
        "true_negative": sum(1 for t, p in zip(true_labels, predicted_labels) if not is_pii(t) and not is_pii(p)),
        "wrong_class": sum(1 for t, p in zip(true_labels, predicted_labels) if is_pii(t) and is_pii(p) and t != p),
    }

    labels = DATA_CLASSES + [NON_PII]
    matrix = [[sum(1 for t, p in zip(true_labels, predicted_labels) if t == r and p == c) for c in labels] for r in labels]
    correct = sum(1 for t, p in zip(true_labels, predicted_labels) if t == p)

    return {
        "categories": categories,
        "micro": {"precision": _pct(micro_p), "recall": _pct(micro_r), "f1": _pct(micro_f1)},
        "macro": {"precision": _pct(macro_p), "recall": _pct(macro_r), "f1": _pct(macro_f1)},
        "accuracy": _pct(correct / len(true_labels)) if true_labels else 0.0,
        "binary": binary,
        "class_confusion": {"labels": labels, "matrix": matrix},
    }


def evaluate_value_level(csv_path: Path = LABELLED_TEST_SET) -> Dict[str, Any]:
    df = pd.read_csv(csv_path, dtype=str, keep_default_na=False)
    true_labels, predicted, errors = [], [], []
    started = time.perf_counter()
    for _, row in df.iterrows():
        text, truth = str(row["text"]), normalise_label(row["label"])
        res = analyze_column("value", [text])
        pred = res["data_class"] if res else NON_PII
        true_labels.append(truth)
        predicted.append(pred)
        if pred != truth:
            errors.append({
                "value": text,  # synthetic test data, safe to display
                "true": truth,
                "predicted": pred,
                "rule": res["rule_name"] if res else None,
                "confidence": res["confidence"] if res else None,
            })
    elapsed_ms = (time.perf_counter() - started) * 1000
    metrics = compute_metrics(true_labels, predicted)
    distribution = {c: true_labels.count(c) for c in DATA_CLASSES + [NON_PII]}
    return {
        "dataset": csv_path.name,
        "samples": len(true_labels),
        "distribution": distribution,
        "latency_ms": round(elapsed_ms / max(len(true_labels), 1), 1),
        "errors": errors,
        **metrics,
    }


def evaluate_column_level(csv_path: Path = COLUMN_TEST_SET, truth_path: Path = COLUMN_GROUND_TRUTH) -> Optional[Dict[str, Any]]:
    if not csv_path.exists() or not truth_path.exists():
        return None
    from app.services.scanner import read_csv  # local import avoids a cycle
    df = read_csv(csv_path)
    truth = pd.read_csv(truth_path, dtype=str, keep_default_na=False)
    rows, true_labels, predicted = [], [], []
    for _, r in truth.iterrows():
        col = str(r["column"])
        if col not in df.columns:
            continue
        expected = normalise_label(r["true_class"])
        res = analyze_column(col, df[col].dropna().tolist())
        pred = res["data_class"] if res else NON_PII
        true_labels.append(expected)
        predicted.append(pred)
        rows.append({
            "column": col,
            "true": expected,
            "predicted": pred,
            "correct": expected == pred,
            "rule": res["rule_name"] if res else None,
            "confidence": res["confidence"] if res else None,
            "match_ratio": res["match_ratio"] if res else None,
        })
    metrics = compute_metrics(true_labels, predicted)
    return {
        "dataset": f"{csv_path.name} + {truth_path.name}",
        "columns": rows,
        "accuracy": metrics["accuracy"],
        "micro": metrics["micro"],
    }


def run_evaluation() -> Dict[str, Any]:
    value = evaluate_value_level()
    column = evaluate_column_level()
    return {
        "evaluated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "rules_version": rules_version(),
        "dataset": value["dataset"],
        "samples": value["samples"],
        "distribution": value["distribution"],
        "overall": {
            "precision": value["micro"]["precision"],
            "recall": value["micro"]["recall"],
            "f1_score": value["micro"]["f1"],
            "accuracy": value["accuracy"],
            "latency_ms": value["latency_ms"],
        },
        "macro": value["macro"],
        "categories": value["categories"],
        "confusion_matrix": value["binary"],
        "class_confusion": value["class_confusion"],
        "errors": value["errors"],
        "column_level": column,
    }


def get_evaluation(refresh: bool = False) -> Dict[str, Any]:
    """Cached evaluation; recomputed when rules change or refresh is requested."""
    with _cache_lock:
        if not refresh and _cache["result"] is not None and _cache["version"] == rules_version():
            return _cache["result"]
        result = run_evaluation()
        _cache.update(version=result["rules_version"], result=result)
        return result


def cached_evaluation() -> Optional[Dict[str, Any]]:
    return _cache["result"]
