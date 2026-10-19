from typing import Optional, Dict

METADATA_REGISTRY: Dict[str, Dict[str, Optional[str]]] = {
    "kyc_prod.customers.full_name": {
        "purpose": "Identity Verification (KYC)",
        "retention": "7 Years statutory",
        "department": "Compliance & Risk",
    },
    "crm.contacts.email": {
        "purpose": "Account Notifications",
        "retention": "2 Years",
        "department": "Marketing",
    },
    "crm.contacts.phone": {
        "purpose": "Customer Support",
        "retention": "2 Years",
        "department": "Customer Success",
    },
    "kyc_prod.identity.aadhaar": {
        "purpose": "Identity Verification (KYC)",
        "retention": "7 Years statutory",
        "department": "Compliance & Risk",
    },
    "kyc_prod.identity.pan": {
        "purpose": "Tax Reporting",
        "retention": "7 Years statutory",
        "department": "Finance",
    },
    "payments.cards.card_number": {
        "purpose": "Billing Settlement",
        "retention": "3 Years",
        "department": "Finance",
    },
    "support.tickets.contact_email": {
        "purpose": "Support Communication",
        "retention": "1 Year",
        "department": "Customer Success",
    },
}

def lookup_metadata(source: str, field_name: str) -> dict:
    key = f"{source}.{field_name}"
    if key in METADATA_REGISTRY:
        return METADATA_REGISTRY[key].copy()
    if source in METADATA_REGISTRY:
        return METADATA_REGISTRY[source].copy()
    return {"purpose": None, "retention": None, "department": None}
