#!/bin/bash

# GovProjects Leads.io - Local-First SQLite Runner
# Adheres to 7-Dwarfs Invariant I3 (Atomic Execution)

set -e

PROJECT_ROOT="/Users/donaldgibson/Documents/Notez/DGTHEKING/KINGDON/02-Projects/Foundry/GOVPROJECTS/govprojects-leads.io"
SCRIPTS_DIR="$PROJECT_ROOT/scripts"

echo "🚀 Starting Local-First Scraper Loop..."

# 1. Initialize Database
echo "🗄️  Initializing SQLite Database..."
python3 "$SCRIPTS_DIR/database.py"

# 2. Ingestion Loop (USA Spending API)
echo "🔍 Running ingestion from USA Spending..."
python3 "$SCRIPTS_DIR/fetch_leads.py"

# 3. AI Enrichment (MECH-103)
echo "🧠 Running AI Enrichment for contractors..."
python3 "$SCRIPTS_DIR/enrichment.py"

# 4. Export for Frontend
echo "📦 Exporting data to JSON for UI..."
python3 "$SCRIPTS_DIR/export_json.py"

echo "✅ Scraper run complete. Refresh your browser to see new data."
