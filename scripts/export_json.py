import sqlite3
import json
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "leads.db")
JSON_PATH = os.path.join(os.path.dirname(__file__), "..", "src", "data", "leads.json")

def export():
    if not os.path.exists(os.path.dirname(JSON_PATH)):
        os.makedirs(os.path.dirname(JSON_PATH))
        
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM leads ORDER BY award_date DESC")
    rows = cursor.fetchall()
    
    leads = []
    for row in rows:
        lead = dict(row)
        # Parse JSON fields
        lead['tags'] = json.loads(lead['tags'])
        lead['contact_info'] = json.loads(lead['contact_info'])
        lead['news_feed'] = json.loads(lead['news_feed'])
        # Convert 1/0 to boolean
        lead['contact_verified'] = bool(lead['contact_verified'])
        lead['is_publicly_traded'] = bool(lead['is_publicly_traded'])
        lead['is_new'] = bool(lead['is_new'])
        leads.append(lead)
        
    with open(JSON_PATH, 'w') as f:
        json.dump(leads, f, indent=2)
        
    conn.close()
    print(f"📦 Exported {len(leads)} leads to {JSON_PATH}")

if __name__ == "__main__":
    export()
