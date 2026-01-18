import pytest
import os
import sqlite3
import json
from scripts.database import init_db
from scripts.fetch_leads import transform_usa_spending_to_lead, transform_sam_gov_to_lead

def test_database_init():
    """GRUMPY: Ensure DB schema is created correctly."""
    if os.path.exists("test_leads.db"):
        os.remove("test_leads.db")
    
    # Mock DB_PATH for test
    import scripts.database
    original_path = scripts.database.DB_PATH
    scripts.database.DB_PATH = "test_leads.db"
    
    scripts.database.init_db()
    
    assert os.path.exists("test_leads.db")
    conn = sqlite3.connect("test_leads.db")
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='leads'")
    assert cursor.fetchone() is not None
    conn.close()
    
    scripts.database.DB_PATH = original_path
    os.remove("test_leads.db")

def test_transformation_integrity():
    """GRUMPY: Verify transformation doesn't lose critical data."""
    mock_usa_record = {
        "Award ID": "TEST123",
        "Recipient Name": "TEST CORP",
        "Award Amount": "50000",
        "Awarding Agency": "DOD",
        "Description": "Test Project",
        "NAICS Description": "Construction"
    }
    
    lead = transform_usa_spending_to_lead(mock_usa_record)
    assert lead['source_id'] == "TEST123"
    assert lead['contractor_name'] == "TEST CORP"
    assert lead['value'] == 50000.0
    assert lead['project_type'] == "Construction"
    
    # Verify contact_info is valid JSON
    info = json.loads(lead['contact_info'])
    assert 'email' in info

def test_sam_gov_transformation():
    """GRUMPY: Ensure SAM.gov mapping works."""
    mock_sam_record = {
        "noticeId": "SAM123",
        "title": "SAM Project",
        "award": {
            "amount": "100000",
            "awardee": {"name": "SAM CORP"}
        }
    }
    
    lead = transform_sam_gov_to_lead(mock_sam_record)
    assert lead['source_id'] == "SAM123"
    assert lead['value'] == 100000.0
    assert "SAM.gov" in lead['tags']
