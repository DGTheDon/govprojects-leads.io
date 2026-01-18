import sqlite3
import os
import json
import time
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "leads.db")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# Configure Gemini
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
else:
    print("⚠️  GEMINI_API_KEY not found in .env. Enrichment will be limited to local heuristics.")

def get_contractor_details_ai(contractor_name):
    """
    Uses Gemini to predict/find company website, ticker, and likely contact patterns.
    """
    if not GEMINI_API_KEY:
        return None

    prompt = f"""
    Find technical details for the following government contractor:
    Company Name: {contractor_name}
    
    Return ONLY a JSON object with:
    {{
      "website": "official website url",
      "stock_ticker": "ticker symbol or null",
      "is_publicly_traded": boolean,
      "estimated_email_pattern": "e.g. first.last@company.com or null"
    }}
    """
    
    try:
        model = genai.GenerativeModel('gemini-2.5-flash')
        response = model.generate_content(prompt)
        # Extract JSON from response text (handle potential markdown formatting)
        clean_text = response.text.strip().replace('```json', '').replace('```', '')
        return json.loads(clean_text)
    except Exception as e:
        print(f"AI Enrichment failed for {contractor_name}: {e}")
        return None

def enrich_leads():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    # Get leads that haven't been enriched yet (where contact_verified is 0 and website is null)
    cursor.execute("SELECT source_id, contractor_name, contact_info FROM leads WHERE contact_verified = 0 LIMIT 10")
    leads = cursor.fetchall()
    
    if not leads:
        print("No leads requiring enrichment found.")
        return

    print(f"🧠 Enriching {len(leads)} leads using AI...")
    
    for lead in leads:
        source_id = lead['source_id']
        contractor_name = lead['contractor_name']
        
        # 1. AI Lookup
        details = get_contractor_details_ai(contractor_name)
        
        if details:
            contact_info = json.loads(lead['contact_info'])
            contact_info['website'] = details.get('website')
            # If we have an email pattern, we can mark it as unverified but available
            if details.get('estimated_email_pattern'):
                contact_info['email_source'] = "AI Predicted"
            
            cursor.execute('''
                UPDATE leads 
                SET 
                    stock_ticker = ?, 
                    is_publicly_traded = ?, 
                    contact_info = ?,
                    contact_verified = 1
                WHERE source_id = ?
            ''', (
                details.get('stock_ticker'),
                1 if details.get('is_publicly_traded') else 0,
                json.dumps(contact_info),
                source_id
            ))
            print(f"✅ Enriched: {contractor_name}")
            
            # Rate limiting for AI API (Gemini 2.5 Flash free tier is 5 RPM)
            time.sleep(15)

    conn.commit()
    conn.close()
    print("✨ Enrichment process complete.")

if __name__ == "__main__":
    enrich_leads()
