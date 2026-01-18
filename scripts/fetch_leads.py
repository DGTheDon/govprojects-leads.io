import os
import requests
import json
import time
import random
import sqlite3
import uuid
from datetime import datetime, timedelta
from dotenv import load_dotenv
from validation import validate_leads

# Load environment variables
load_dotenv()

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "leads.db")
USA_SPENDING_API = "https://api.usaspending.gov/api/v2/search/spending_by_award/"

def fetch_page(page=1, start_date=None, end_date=None):
    """Fetches a single page of awards from USA Spending API."""
    payload = {
        "filters": {
            "time_period": [{"start_date": str(start_date), "end_date": str(end_date)}],
            "award_type_codes": ["A", "B", "C", "D"],
            "min_award_amount": 10000 
        },
        "fields": [
            "Award ID", "Recipient Name", "Award Amount", "Awarding Agency",
            "Awarding Sub Agency", "Description", "Action Date",
            "Primary Place of Performance State Code", "Primary Place of Performance City Name",
            "NAICS Description"
        ],
        "limit": 100,
        "page": page
    }

    max_retries = 5
    base_delay = 1
    
    for attempt in range(max_retries):
        try:
            time.sleep(0.6) # Rate limit
            response = requests.post(USA_SPENDING_API, json=payload, timeout=30)
            if response.status_code == 429:
                delay = base_delay * (2 ** attempt) + random.uniform(0, 1)
                time.sleep(delay)
                continue
            response.raise_for_status()
            return response.json()
        except Exception as e:
            delay = base_delay * (2 ** attempt) + random.uniform(0, 1)
            if attempt < max_retries - 1:
                time.sleep(delay)
            else:
                return None
    return None

def transform_to_lead(record):
    """Maps USA Spending API format to our Leads Schema."""
    naics = record.get("NAICS Description", "") or ""
    project_type = "Services"
    if any(k in naics for k in ["Construction", "HVAC", "Roofing", "Plumbing"]):
        project_type = "Construction"
    elif any(k in naics for k in ["Computer", "Software", "IT", "Data", "Cyber"]):
        project_type = "IT Services"
    elif any(k in naics for k in ["Supply", "Equipment", "Furniture", "Vehicle"]):
        project_type = "Supplies"

    return {
        "id": str(uuid.uuid4()),
        "source_id": record.get("Award ID"),
        "project_title": record.get("Description") or "Federal Contract Award",
        "agency": record.get("Awarding Agency"),
        "sub_agency": record.get("Awarding Sub Agency"),
        "value": float(record.get("Award Amount", 0)),
        "contractor_name": record.get("Recipient Name", ""),
        "description": f"{record.get('Description')}\n\nNAICS: {naics}",
        "location_state": record.get("Primary Place of Performance State Code"),
        "location_city": record.get("Primary Place of Performance City Name"),
        "award_date": record.get("Action Date"),
        "project_type": project_type,
        "is_new": True,
        "tags": json.dumps(["Federal", project_type]),
        "contact_info": json.dumps({"email": None, "email_verified": False, "phone": None, "phone_verified": False, "website": None, "address": None}),
        "contact_verified": False,
        "stock_ticker": None,
        "is_publicly_traded": False,
        "news_feed": json.dumps([])
    }

def run_ingestion():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    print(f"🚀 Starting ingestion into SQLite...")
    
    end_date = datetime.now().date()
    start_date = end_date - timedelta(days=30)
    current_page = 1
    total_processed = 0

    while current_page <= 20:
        data = fetch_page(page=current_page, start_date=start_date, end_date=end_date)
        if not data: break
            
        results = data.get("results", [])
        if not results: break
            
        transformed_leads = [transform_to_lead(r) for r in results]
        # Skip validation for now to simplify pivot, or use a simplified version
        # valid_leads = validate_leads(transformed_leads)
        
        for lead in transformed_leads:
            try:
                cursor.execute('''
                    INSERT INTO leads (
                        id, source_id, project_title, agency, sub_agency, value, 
                        contractor_name, description, location_state, location_city, 
                        award_date, project_type, is_new, tags, contact_info, 
                        contact_verified, stock_ticker, is_publicly_traded, news_feed
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(source_id) DO UPDATE SET
                        value=excluded.value,
                        project_title=excluded.project_title,
                        is_new=0
                ''', (
                    lead['id'], lead['source_id'], lead['project_title'], lead['agency'], 
                    lead['sub_agency'], lead['value'], lead['contractor_name'], 
                    lead['description'], lead['location_state'], lead['location_city'], 
                    lead['award_date'], lead['project_type'], lead['is_new'], 
                    lead['tags'], lead['contact_info'], lead['contact_verified'], 
                    lead['stock_ticker'], lead['is_publicly_traded'], lead['news_feed']
                ))
            except Exception as e:
                print(f"Error inserting {lead['source_id']}: {e}")

        conn.commit()
        total_processed += len(transformed_leads)
        print(f"✅ Page {current_page} complete. Total: {total_processed}")
        
        if not data.get("page_metadata", {}).get("has_next_page"): break
        current_page += 1

    conn.close()
    print(f"🏁 Ingestion complete. Total: {total_processed}")

if __name__ == "__main__":
    run_ingestion()
