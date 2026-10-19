# app/services/detector.py
from typing import List, Dict, Any, Optional
from presidio_analyzer import AnalyzerEngine, PatternRecognizer, Pattern
from app.core.config import RULES_CONFIG, DATA_CLASSES_CONFIG

# 1. Initialize the NLP Analyzer (Loads the spaCy model automatically)
print("Loading Presidio NLP Engine...")
analyzer = AnalyzerEngine()

# 2. Dynamically register Custom Rules from rules.yaml
# This fulfills the requirement: "Detect candidate personal-data fields using configurable rules"
print("Registering custom Indian rules...")
for rule in RULES_CONFIG.get("custom_recognizers", []):
    pattern = Pattern(
        name=rule["name"], 
        regex=rule["regex"], 
        score=0.85 # Base confidence for regex matches
    )
    recognizer = PatternRecognizer(
        supported_entity=rule["supported_entity"],
        patterns=[pattern],
        context=rule["context"] # Words like "pan", "aadhaar" boost confidence
    )
    # Add the custom rule to the main engine
    analyzer.registry.add_recognizer(recognizer)

def map_entity_to_class(entity: str) -> str:
    """Maps a Presidio entity (e.g., IN_PAN) to the 5 hackathon data classes."""
    for data_class, entities in DATA_CLASSES_CONFIG["data_classes"].items():
        if entity in entities:
            return data_class
    return "Unknown"

def analyze_column(column_name: str, values: List[str]) -> Optional[Dict[str, Any]]:
    """
    Analyzes a sample of values from a single column.
    Returns the dominant PII type found, or None if the column is clean.
    """
    if not values:
        return None

    # Clean values: remove nulls, convert to string, take a unique sample of up to 20
    valid_values = [str(v) for v in values if v is not None and str(v).strip() != ""]
    unique_values = list(set(valid_values))[:20]
    
    if not unique_values:
        return None

    entity_scores = {}

    # Analyze each value in the sample
    for val in unique_values:
        # We pass the column name as "context". 
        # This means if column_name="pan_card" and value="ABCDE1234F", confidence goes up!
        results = analyzer.analyze(
            text=val, 
            entities=[], 
            language='en',
            context=[column_name] 
        )
        
        for res in results:
            # Keep track of the highest score for each entity type
            if res.entity_type not in entity_scores or res.score > entity_scores[res.entity_type]:
                entity_scores[res.entity_type] = res.score

    if not entity_scores:
        return None

    # Find the entity with the highest confidence score
    best_entity = max(entity_scores, key=entity_scores.get)
    best_score = entity_scores[best_entity]
    
    # Lower the threshold slightly if we want to catch edge cases, 0.50 is a good start
    if best_score < 0.50:
        return None

    return {
        "pii_type": best_entity,
        "data_class": map_entity_to_class(best_entity),
        "confidence": round(best_score, 2)
    }