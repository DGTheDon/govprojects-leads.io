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
SAM_GOV_API = "https://api.sam.gov/opportunities/v2/search"
SAM_GOV_API_KEY = os.getenv("SAM_GOV_API_KEY")

def fetch_usa_spending_page(page=1, start_date=None, end_date=None):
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

def fetch_sam_gov_page(offset=0, start_date=None, end_date=None):
    """Fetches a page of opportunities from SAM.gov API."""
    if not SAM_GOV_API_KEY:
        print("⚠️  SAM_GOV_API_KEY not found. Skipping SAM.gov fetch.")
        return None

    # SAM.gov expects MM/dd/yyyy
    posted_from = start_date.strftime('%m/%d/%Y')
    posted_to = end_date.strftime('%m/%d/%Y')

    params = {
        "api_key": SAM_GOV_API_KEY,
        "postedFrom": posted_from,
        "postedTo": posted_to,
        "limit": 100,
        "offset": offset,
        "ptype": "a" # Award Notices
    }

    max_retries = 5
    base_delay = 1
    
    for attempt in range(max_retries):
        try:
            time.sleep(1) # More conservative rate limit for SAM.gov
            response = requests.get(SAM_GOV_API, params=params, timeout=30)
            if response.status_code == 429:
                delay = base_delay * (2 ** attempt) + random.uniform(0, 1)
                time.sleep(delay)
                continue
            response.raise_for_status()
            return response.json()
        except Exception as e:
            print(f"SAM.gov error: {e}")
            delay = base_delay * (2 ** attempt) + random.uniform(0, 1)
            if attempt < max_retries - 1:
                time.sleep(delay)
            else:
                return None
    return None

def transform_usa_spending_to_lead(record):
    """Maps USA Spending API format to our Leads Schema."""
    naics = record.get("NAICS Description", "") or ""
    project_type = categorize_naics(naics)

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
        "tags": json.dumps(["Federal", project_type, "USA Spending"]),
        "contact_info": json.dumps({"email": None, "email_verified": False, "phone": None, "phone_verified": False, "website": None, "address": None}),
        "contact_verified": False,
        "stock_ticker": None,
        "is_publicly_traded": False,
        "news_feed": json.dumps([])
    }

def transform_sam_gov_to_lead(record):
    """Maps SAM.gov API format to our Leads Schema."""
    award_info = record.get("award", {})
    awardee = award_info.get("awardee", {})
    location = awardee.get("location", {})
    
    naics = record.get("naicsCode", "")
    project_type = categorize_naics(naics)

    return {
        "id": str(uuid.uuid4()),
        "source_id": record.get("noticeId"),
        "project_title": record.get("title") or "SAM.gov Award Notice",
        "agency": record.get("department") or "Unknown",
        "sub_agency": record.get("subTier"),
        "value": float(award_info.get("amount", 0) or 0),
        "contractor_name": awardee.get("name", ""),
        "description": f"{record.get('title')}\n\nNotice Type: {record.get('type')}\nNAICS: {naics}",
        "location_state": location.get("state", {}).get("code"),
        "location_city": location.get("city", {}).get("name"),
        "award_date": award_info.get("date") or record.get("postedDate"),
        "project_type": project_type,
        "is_new": True,
        "tags": json.dumps(["Federal", project_type, "SAM.gov"]),
        "contact_info": json.dumps({"email": None, "email_verified": False, "phone": None, "phone_verified": False, "website": None, "address": None}),
        "contact_verified": False,
        "stock_ticker": None,
        "is_publicly_traded": False,
        "news_feed": json.dumps([])
    }

def categorize_naics(naics_desc_or_code):
    """Simple helper to categorize based on NAICS string or code."""
    val = str(naics_desc_or_code).lower()
    if any(k in val for k in ["construction", "hvac", "roofing", "plumbing", "23"]):
        return "Construction"
    elif any(k in val for k in ["computer", "software", "it", "data", "cyber", "5415"]):
        return "IT Services"
    elif any(k in val for k in ["supply", "equipment", "furniture", "vehicle"]):
        return "Supplies"
    return "Services"

def run_ingestion():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    end_date = datetime.now().date()
    start_date = end_date - timedelta(days=30)

    # --- USA SPENDING ---
    print(f"🚀 Ingesting USA Spending...")
    current_page = 1
    while current_page <= 5: # Limit for now
        data = fetch_usa_spending_page(page=current_page, start_date=start_date, end_date=end_date)
        if not data: break
        results = data.get("results", [])
        if not results: break
        
        leads = [transform_usa_spending_to_lead(r) for r in results]
        upsert_leads(cursor, leads)
        conn.commit()
        print(f"✅ USA Spending Page {current_page} complete.")
        if not data.get("page_metadata", {}).get("has_next_page"): break
        current_page += 1

    # --- SAM.GOV ---
    if SAM_GOV_API_KEY:
        print(f"🚀 Ingesting SAM.gov...")
        offset = 0
        while offset < 500: # Limit for now
            data = fetch_sam_gov_page(offset=offset, start_date=start_date, end_date=end_date)
            if not data: break
            results = data.get("opportunitiesData", [])
            if not results: break
            
            leads = [transform_sam_gov_to_lead(r) for r in results]
            upsert_leads(cursor, leads)
            conn.commit()
            print(f"✅ SAM.gov Offset {offset} complete.")
            offset += 100
            if len(results) < 100: break

    conn.close()
    print(f"🏁 Ingestion complete.")

def upsert_leads(cursor, leads):
    for lead in leads:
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
            pass

if __name__ == "__main__":
    run_ingestion()
