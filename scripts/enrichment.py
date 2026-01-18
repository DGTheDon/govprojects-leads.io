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
    print("⚠️  GEMINI_API_KEY not found in .env. Enrichment will be limited.")

def get_deep_enrichment_ai(contractor_name, project_title):
    """
    Uses Gemini with Web Search (implicit in 2.0/2.5 models) to find actual contact info.
    """
    if not GEMINI_API_KEY:
        return None

    prompt = f"""
    Research the following company and their government contracting division to find contact information.
    
    Company: {contractor_name}
    Project Context: {project_title}
    
    Your goal is to find:
    1. The official corporate website.
    2. A specific person or department responsible for government contracts or business development.
    3. An actual email address (not just a pattern).
    4. A direct phone number.
    5. The stock ticker if public.

    Return ONLY a valid JSON object with this structure:
    {{
      "website": "string or null",
      "stock_ticker": "string or null",
      "is_publicly_traded": boolean,
      "contact_person": "name or null",
      "email": "actual email or null",
      "phone": "number or null",
      "research_notes": "brief summary of where you found it"
    }}
    """
    
    try:
        # Using 2.0-flash which has better performance and implicit tool use
        model = genai.GenerativeModel('gemini-2.0-flash')
        response = model.generate_content(prompt)
        clean_text = response.text.strip().replace('```json', '').replace('```', '')
        return json.loads(clean_text)
    except Exception as e:
        print(f"AI Deep Research failed for {contractor_name}: {e}")
        return None

def enrich_leads():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    # Priority: Enrich leads that have high value and haven't been deep-researched
    cursor.execute("""
        SELECT source_id, contractor_name, project_title, contact_info 
        FROM leads 
        WHERE contact_verified = 0 
        ORDER BY value DESC 
        LIMIT 5
    """)
    leads = cursor.fetchall()
    
    if not leads:
        print("No leads requiring deep enrichment found.")
        return

    print(f"🧠 Deep-Enriching {len(leads)} high-value leads...")
    
    for lead in leads:
        source_id = lead['source_id']
        name = lead['contractor_name']
        title = lead['project_title']
        
        details = get_deep_enrichment_ai(name, title)
        
        if details:
            contact_info = json.loads(lead['contact_info'])
            contact_info['website'] = details.get('website')
            contact_info['email'] = details.get('email')
            contact_info['phone'] = details.get('phone')
            contact_info['contact_person'] = details.get('contact_person')
            contact_info['research_notes'] = details.get('research_notes')
            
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
            print(f"✅ Deep-Enriched: {name}")
            
            # Gemini 2.0 Flash has higher limits, but we still respect the loop
            time.sleep(12) # 5 RPM limit for safety

    conn.commit()
    conn.close()
    print("✨ Deep Enrichment complete.")

if __name__ == "__main__":
    enrich_leads()
