import os
import requests
import json
from datetime import datetime, timedelta
from dotenv import load_dotenv
from supabase import create_client, Client

# Load environment variables
load_dotenv()

SUPABASE_URL = os.getenv("VITE_SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_KEY") # Needs Service Key for writes

if not SUPABASE_URL or not SUPABASE_KEY:
    print("Error: Missing Supabase credentials. Check your .env file.")
    print("Required: VITE_SUPABASE_URL, SUPABASE_SERVICE_KEY")
    exit(1)

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

USA_SPENDING_API = "https://api.usaspending.gov/api/v2/search/spending_by_award/"

def fetch_recent_awards():
    """
    Fetches prime awards from USA Spending API for the last 30 days.
    """
    print(f"Fetching recent awards from USA Spending API...")
    
    end_date = datetime.now().date()
    start_date = end_date - timedelta(days=30)
    
    payload = {
        "filters": {
            "time_period": [
                {
                    "start_date": str(start_date),
                    "end_date": str(end_date)
                }
            ],
            "award_type_codes": ["A", "B", "C", "D"], # A-D are Contracts
            "min_award_amount": 10000 
        },
        "fields": [
            "Award ID",
            "Recipient Name",
            "Award Amount",
            "Awarding Agency",
            "Awarding Sub Agency",
            "Description",
            "Action Date",
            "Primary Place of Performance State Code",
            "Primary Place of Performance City Name",
            "NAICS Description"
        ],
        "limit": 50,
        "page": 1
    }

    try:
        response = requests.post(USA_SPENDING_API, json=payload)
        response.raise_for_status()
        data = response.json()
        return data.get("results", [])
    except Exception as e:
        print(f"API Request Failed: {e}")
        return []

def transform_to_lead(record):
    """
    Maps USA Spending API format to our Leads Schema.
    """
    # Simple logic to determine project type based on NAICS
    naics = record.get("NAICS Description", "") or ""
    project_type = "Services"
    if "Construction" in naics or "HVAC" in naics:
        project_type = "Construction"
    elif "Computer" in naics or "Software" in naics or "IT" in naics:
        project_type = "IT Services"
    elif "Supply" in naics or "Equipment" in naics:
        project_type = "Supplies"

    return {
        "source_id": record.get("Award ID"),
        "project_title": record.get("Description") or "Federal Contract Award",
        "agency": record.get("Awarding Agency"),
        "sub_agency": record.get("Awarding Sub Agency"),
        "value": float(record.get("Award Amount", 0)),
        "contractor_name": record.get("Recipient Name"),
        "description": f"{record.get('Description')}\n\nNAICS: {naics}",
        "location_state": record.get("Primary Place of Performance State Code"),
        "location_city": record.get("Primary Place of Performance City Name"),
        "award_date": record.get("Action Date"),
        "project_type": project_type,
        "is_new": True,
        "tags": ["Federal", project_type],
        # Defaults
        "contact_info": {},
        "contact_verified": False,
        "is_publicly_traded": False,
        "news_feed": []
    }

def run_ingestion():
    raw_leads = fetch_recent_awards()
    print(f"Found {len(raw_leads)} records. Transforming...")
    
    transformed_leads = []
    for record in raw_leads:
        transformed_leads.append(transform_to_lead(record))
        
    print(f"Upserting {len(transformed_leads)} leads to Supabase...")
    
    # Upsert data (requires unique source_id constraint in DB)
    try:
        data, count = supabase.table("leads").upsert(transformed_leads, on_conflict="source_id").execute()
        print("Success! Data ingestion complete.")
    except Exception as e:
        print(f"Database Error: {e}")

if __name__ == "__main__":
    run_ingestion()
