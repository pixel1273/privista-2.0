from pydantic import BaseModel, Field
from typing import List, Optional, Any
from uuid import UUID, uuid4

class FieldEvidence(BaseModel):
    id: UUID = Field(default_factory=uuid4)
    source: str = Field(..., description="CSV filename or SQL table.column")
    field_name: str
    data_class: str
    pii_type: str
    confidence: float
    purpose: Optional[str] = None
    retention: Optional[str] = None
    missing_metadata: bool = True

class SQLScanRequest(BaseModel):
    connection_string: str = Field(..., description="e.g., sqlite:///./data/sample.db")

class EvaluationRequest(BaseModel):
    true_labels: List[str]
    predicted_labels: List[str]

class EvaluationResponse(BaseModel):
    report: dict
    macro_avg_precision: float
    macro_avg_recall: float

class ScanStartRequest(BaseModel):
    sourceType: str
    sourceRef: Any
    scanMode: str = "deep"
    threshold: int = 90
    frameworks: dict = {}
    checklist: dict = {}

class ScanTestConnectionRequest(BaseModel):
    dialect: str = "PostgreSQL"
    host: str = ""
    port: str = "5432"
    dbName: str = ""
    username: str = ""
    password: str = ""
    schema: str = "public"

class RuleTestRequest(BaseModel):
    text: str