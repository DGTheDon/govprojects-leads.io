# GovProjects Leads.io - 7-Dwarfs Integration

This project is governed by the **7-Dwarfs Protocol (v4.0)**. 

## 🛡️ Protocol Invariants
1. **Stateless Execution:** All logic is processed in iterative bursts via `run.sh`.
2. **Persistence Layer:** The single source of truth is `leads.db` (Layer 6).
3. **Ontology Driven:** Decisions are guided by `capabilities_ledger.json`.

## 🛠️ Components
- **DOC (Orchestrator):** Managed via `execution_plan.json`.
- **DOPEY (Executor):** `scripts/fetch_leads.py`.
- **GRUMPY (Validator):** `scripts/validation.py`.
- **MECH-103 (Enricher):** `scripts/enrichment.py`.

## 🚀 Usage
To run a full cycle (Scrape → Enrich → Export):
```bash
./run.sh
```

To update the swarm's goals, modify `capabilities_ledger.json` and request a re-plan.
