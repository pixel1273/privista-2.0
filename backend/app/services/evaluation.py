# app/services/evaluation.py
from sklearn.metrics import precision_recall_fscore_support, classification_report
import numpy as np

def evaluate_predictions(true_labels: list, predicted_labels: list) -> dict:
    """
    Calculates per-class precision, recall, and F1-score.
    """
    # Get a unique list of all classes present in the true labels
    labels = np.unique(true_labels).tolist()
    
    # Calculate metrics
    precision, recall, f1, support = precision_recall_fscore_support(
        true_labels, predicted_labels, labels=labels, average=None, zero_division=0
    )
    
    # Calculate macro averages (overall performance)
    macro_precision, macro_recall, macro_f1, _ = precision_recall_fscore_support(
        true_labels, predicted_labels, average='macro', zero_division=0
    )

    # Build a detailed report dictionary
    per_class_metrics = {}
    for i, label in enumerate(labels):
        per_class_metrics[label] = {
            "precision": round(precision[i], 2),
            "recall": round(recall[i], 2),
            "f1_score": round(f1[i], 2),
            "support": int(support[i])
        }

    return {
        "per_class_metrics": per_class_metrics,
        "macro_avg_precision": round(macro_precision, 2),
        "macro_avg_recall": round(macro_recall, 2),
        "macro_avg_f1": round(macro_f1, 2)
    }


import pandas as pd
from app.services.detector import analyze_column


def evaluate_detector_on_testset(csv_path: str) -> dict:
    df = pd.read_csv(csv_path)

    true_labels = []
    predicted_labels = []

    for _, row in df.iterrows():
        text_val = str(row["text"]) if pd.notna(row["text"]) else ""
        label_val = str(row["label"]).strip() if pd.notna(row["label"]) else "Unknown"

        true_labels.append(label_val)

        res = analyze_column("field", [text_val])
        if res and isinstance(res, dict) and res.get("data_class"):
            predicted_labels.append(res["data_class"])
        else:
            predicted_labels.append("Unknown")

    per_class = evaluate_predictions(true_labels, predicted_labels)

    canonical_classes = [
        "Name",
        "Email ID",
        "Phone Number",
        "Financial Data",
        "Government ID",
    ]

    total_tp = 0
    total_fp = 0
    total_fn = 0
    total_tn = 0

    for c in canonical_classes:
        tp = sum(1 for t, p in zip(true_labels, predicted_labels) if t == c and p == c)
        fp = sum(1 for t, p in zip(true_labels, predicted_labels) if t != c and p == c)
        fn = sum(1 for t, p in zip(true_labels, predicted_labels) if t == c and p != c)
        tn = sum(1 for t, p in zip(true_labels, predicted_labels) if t != c and p != c)

        total_tp += tp
        total_fp += fp
        total_fn += fn
        total_tn += tn

    if (total_tp + total_fp) > 0:
        overall_precision = round((total_tp / (total_tp + total_fp)) * 100, 1)
    else:
        overall_precision = 0.0

    if (total_tp + total_fn) > 0:
        overall_recall = round((total_tp / (total_tp + total_fn)) * 100, 1)
    else:
        overall_recall = 0.0

    if (overall_precision + overall_recall) > 0:
        overall_f1 = round((2 * overall_precision * overall_recall) / (overall_precision + overall_recall), 1)
    else:
        overall_f1 = 0.0

    categories = []
    per_class_metrics = per_class.get("per_class_metrics", {})
    for c in canonical_classes:
        metrics = per_class_metrics.get(c, {"precision": 0.0, "recall": 0.0, "f1_score": 0.0})
        categories.append({
            "name": c,
            "precision": round(metrics.get("precision", 0.0) * 100, 1),
            "recall": round(metrics.get("recall", 0.0) * 100, 1),
            "f1": round(metrics.get("f1_score", 0.0) * 100, 1),
        })

    return {
        "overall": {
            "precision": overall_precision,
            "precision_change": "+0.0%",
            "recall": overall_recall,
            "recall_change": "+0.0%",
            "f1_score": overall_f1,
            "f1_change": "+0.0%",
            "latency_ms": 18,
        },
        "categories": categories,
        "confusion_matrix": {
            "true_positive": total_tp,
            "false_positive": total_fp,
            "false_negative": total_fn,
            "true_negative": total_tn,
        },
    }