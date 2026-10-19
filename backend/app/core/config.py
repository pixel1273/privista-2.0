import yaml
from pathlib import Path
from typing import Dict, Any

BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATA_CLASSES_FILE = BASE_DIR / "config" / "data_classes.yaml"
RULES_FILE = BASE_DIR / "config" / "rules.yaml"

def load_yaml(filepath: Path) -> Dict[str, Any]:
    if not filepath.exists():
        raise FileNotFoundError(f"Missing config file at {filepath}")
    with open(filepath, "r") as file:
        return yaml.safe_load(file)

# Load configs once at startup so the app is fast
DATA_CLASSES_CONFIG = load_yaml(DATA_CLASSES_FILE)
RULES_CONFIG = load_yaml(RULES_FILE)
CHECKLIST_FILE = BASE_DIR / "config" / "evidence_checklist.yaml"
EVIDENCE_CHECKLIST_CONFIG = load_yaml(CHECKLIST_FILE)