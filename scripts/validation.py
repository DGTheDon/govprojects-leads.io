from pydantic import BaseModel, Field, validator
from typing import List, Optional, Dict
from datetime import datetime

class ContactInfoSchema(BaseModel):
    email: Optional[str] = None
    email_verified: bool = False
    phone: Optional[str] = None
    phone_verified: bool = False
    website: Optional[str] = None
    address: Optional[str] = None

class LeadSchema(BaseModel):
    source_id: str
    project_title: str
    agency: str
    sub_agency: Optional[str] = None
    value: float
    contractor_name: str
    description: str
    location_state: Optional[str] = None
    location_city: Optional[str] = None
    award_date: str
    project_type: str
    is_new: bool = True
    tags: List[str] = []
    contact_info: ContactInfoSchema
    contact_verified: bool = False
    stock_ticker: Optional[str] = None
    is_publicly_traded: bool = False
    news_feed: List[Dict] = []

    @validator('award_date')
    def validate_date(cls, v):
        try:
            # Check if it's a valid date string
            datetime.strptime(v, '%Y-%m-%d')
            return v
        except ValueError:
            raise ValueError('award_date must be in YYYY-MM-DD format')

def validate_leads(leads: List[Dict]) -> List[Dict]:
    """
    Validates a list of leads against the LeadSchema.
    Returns only valid leads.
    """
    valid_leads = []
    for lead_data in leads:
        try:
            lead = LeadSchema(**lead_data)
            valid_leads.append(lead.model_dump())
        except Exception as e:
            print(f"Validation failed for lead {lead_data.get('source_id')}: {e}")
            continue
    return valid_leads
