Lead Automation – TypeScript Project

Bar.AI – Home Assignment
Author: Eyal Hefer

📌 Overview

This project implements a small automation workflow for ingesting, validating, classifying, and reporting leads.
It was developed as part of the Bar.AI home assignment and demonstrates clean logic, modular TypeScript structure,
and modern AI-assisted development using Cursor AI and ChatGPT.

The script supports:

Reading leads from CSV, inline JSON, or STDIN

Normalizing and validating input data

Email validation and rejection handling

Priority classification (High / Medium / Low)

Alerts for High priority leads (console or optional Discord webhook)

Persisting output to:

storage.json – valid leads

rejected.json – invalid/skipped leads

report.txt – summary line

Running in PowerShell using tsx

📥 Input Format

Each lead must include:

Field	Type	Description
Name	string	Lead name
Email	string	Lead email address
Source	string	Marketing/source channel
Budget	number	Determines priority

Priority logic:

if (budget > 5000)      => "High"
else if (budget > 1000) => "Medium"
else                    => "Low"


A sample CSV file is included: sample_leads.csv.

📁 Project Structure
ts-leads-project/
├─ main.ts
├─ package.json
├─ tsconfig.json
├─ sample_leads.csv
├─ storage.json        (generated)
├─ rejected.json       (generated)
├─ report.txt          (generated)
├─ .env.example
└─ README.md

▶️ Running the Project (PowerShell Friendly)
1. Install dependencies:
npm install

2. Run with CSV (dry run):
npx tsx main.ts --csv sample_leads.csv --dry-run

3. Run with inline JSON:
npx tsx main.ts --json "[{ \"Name\": \"Dana\", \"Email\": \"dana@example.com\", \"Source\": \"FB\", \"Budget\": 6001 }]" --dry-run

4. Run with STDIN:
Get-Content .\sample_leads.json | npx tsx main.ts --stdin --dry-run

🚨 Discord Alerts (Optional)

To enable real-time Discord webhook alerts:

Create a .env file based on .env.example:

DISCORD_WEBHOOK_URL=your_webhook_url
DRY_RUN=0


Run:

npx tsx main.ts --csv sample_leads.csv


When DRY_RUN=0, High-priority leads are sent to Discord; otherwise alerts print to console.

📊 Output Files
storage.json

Contains all valid, normalized leads, including computed Priority.

rejected.json

Contains invalid leads that failed validation (e.g., wrong email format),
added during the Cursor-assisted refactor.

report.txt

Contains a one-line summary, for example:

2 high, 2 medium, 2 low leads


The script also prints human-readable alerts and the final { leads, summary } JSON to stdout.

🤖 AI-Assisted Development (Cursor AI)

During development, Cursor AI was used to:

Refactor the TypeScript implementation

Add email validation

Generate rejected.json

Improve readability and structure

Fix ESM/TSX compatibility issues

Help create automation logic and development documentation

A recording demonstrating a successful run is included in this repository.

🎥 Demo Video

A short video demonstrating the successful execution of the project:

👉 (Insert your video link here after upload)
Example:

https://github.com/EyalHefer/lead-automation-ts/blob/main/media/run-demo.mp4

✅ Status

All assignment requirements have been completed:

✔ Working automation pipeline

✔ Clean logic and modular TypeScript

✔ CSV/JSON/STDIN ingestion

✔ High-priority alerts

✔ storage.json / rejected.json / report.txt outputs

✔ Documentation (README)

✔ Demo video

✔ AI-assisted development using Cursor & ChatGPT
