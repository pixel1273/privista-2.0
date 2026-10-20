from typing import Optional, Dict

METADATA_REGISTRY: Dict[str, Dict[str, Optional[str]]] = {
    "kyc_prod.customers.full_name": {
        "purpose": "Identity Verification (KYC)",
        "retention": "7 Years statutory",
        "department": "Compliance & Risk",
    },
    "customers.full_name": {
        "purpose": "Identity Verification (KYC)",
        "retention": "7 Years statutory",
        "department": "Compliance & Risk",
    },
    "customers.email": {
        "purpose": "Account Notifications",
        "retention": "2 Years",
        "department": "Marketing",
    },
    "customers.phone": {
        "purpose": "Customer Support",
        "retention": "2 Years",
        "department": "Customer Success",
    },
    "customers.aadhaar": {
        "purpose": "Identity Verification (KYC)",
        "retention": "7 Years statutory",
        "department": "Compliance & Risk",
    },
    "customers.pan": {
        "purpose": "Tax Reporting",
        "retention": "7 Years statutory",
        "department": "Finance",
    },
    "payments.credit_card": {
        "purpose": "Billing Settlement",
        "retention": "3 Years",
        "department": "Finance",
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

FIELD_FALLBACKS: Dict[str, Dict[str, Optional[str]]] = {
    "customer_name": {
        "purpose": "Identity Verification (KYC)",
        "retention": "7 Years statutory",
        "department": "Compliance & Risk",
    },
    "full_name": {
        "purpose": "Identity Verification (KYC)",
        "retention": "7 Years statutory",
        "department": "Compliance & Risk",
    },
    "email": {
        "purpose": "Account Notifications",
        "retention": "2 Years",
        "department": "Marketing",
    },
    "email_address": {
        "purpose": "Account Notifications",
        "retention": "2 Years",
        "department": "Marketing",
    },
    "phone": {
        "purpose": "Customer Support",
        "retention": "2 Years",
        "department": "Customer Success",
    },
    "phone_number": {
        "purpose": "Customer Support",
        "retention": "2 Years",
        "department": "Customer Success",
    },
    "aadhaar": {
        "purpose": "Identity Verification (KYC)",
        "retention": "7 Years statutory",
        "department": "Compliance & Risk",
    },
    "aadhaar_number": {
        "purpose": "Identity Verification (KYC)",
        "retention": "7 Years statutory",
        "department": "Compliance & Risk",
    },
    "pan": {
        "purpose": "Tax Reporting",
        "retention": "7 Years statutory",
        "department": "Finance",
    },
    "pan_number": {
        "purpose": "Tax Reporting",
        "retention": "7 Years statutory",
        "department": "Finance",
    },
    "credit_card": {
        "purpose": "Billing Settlement",
        "retention": "3 Years",
        "department": "Finance",
    },
    "credit_card_number": {
        "purpose": "Billing Settlement",
        "retention": "3 Years",
        "department": "Finance",
    },
}

def lookup_metadata(source: str, field_name: str) -> dict:
    key = f"{source}.{field_name}"
    if key in METADATA_REGISTRY:
        return METADATA_REGISTRY[key].copy()
    if source in METADATA_REGISTRY:
        return METADATA_REGISTRY[source].copy()
    
    # Try normalized field name lookup in enterprise declared catalog
    norm_field = field_name.strip().lower()
    if norm_field in FIELD_FALLBACKS:
        return FIELD_FALLBACKS[norm_field].copy()
        
    return {"purpose": None, "retention": None, "department": None}
