import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "leads.db")

def init_db():
    """Initializes the SQLite database with the leads table."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Create leads table matching types.ts schema
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS leads (
            id TEXT PRIMARY KEY,
            source_id TEXT UNIQUE,
            project_title TEXT,
            agency TEXT,
            sub_agency TEXT,
            value REAL,
            contractor_name TEXT,
            description TEXT,
            location_state TEXT,
            location_city TEXT,
            award_date TEXT,
            project_type TEXT,
            is_new BOOLEAN DEFAULT 1,
            tags TEXT, -- JSON string
            contact_info TEXT, -- JSON string
            contact_verified BOOLEAN DEFAULT 0,
            stock_ticker TEXT,
            is_publicly_traded BOOLEAN DEFAULT 0,
            news_feed TEXT, -- JSON string
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    conn.close()
    print(f"✅ Database initialized at {DB_PATH}")

if __name__ == "__main__":
    init_db()
