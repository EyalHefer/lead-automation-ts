# TypeScript Leads Project

## Setup (Windows PowerShell-friendly)
```powershell
# 1) Install deps
npm install

# 2) Dry-run from CSV
npx ts-node main.ts --csv sample_leads.csv --dry-run

# 3) Inline JSON
npx ts-node main.ts --json '[{"Name":"Dana","Email":"d@x","Source":"FB","Budget":6001}]' --dry-run

# 4) Real Discord webhook (optional)
# Create .env and set DISCORD_WEBHOOK_URL=...
npx ts-node main.ts --csv sample_leads.csv
```
