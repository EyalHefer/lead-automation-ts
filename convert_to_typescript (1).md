# Task: Convert Python Lead Automation to TypeScript (Node.js)

## 🎯 Objective
Convert the existing **Python automation project** (`main.py`) into a clean, modular **TypeScript (Node.js)** solution, preserving the same logic and flow.

The Python version:
- Reads leads from a CSV or JSON.
- Normalizes and classifies each lead by budget → priority (High / Medium / Low).
- Sends alerts for High-priority leads (via Discord webhook or console log).
- Stores all processed data in `storage.json`.
- Creates a summary report `report.txt`.

---

## 🧱 Environment Setup

### 🐍 Python (for reference / original code)
If you want to keep a Python virtual environment for testing the original version:
```bash
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
python main.py --csv sample_leads.csv --dry-run
```

This helps verify that your TypeScript implementation matches the Python output.

---

### 🟦 Node.js + TypeScript Environment
Create a new Node.js project inside the same folder (or a subfolder like `ts_version/`).

1. Initialize Node project:
   ```bash
   npm init -y
   ```

2. Install dependencies:
   ```bash
   npm i axios dotenv
   npm i -D typescript ts-node @types/node yargs papaparse
   npx tsc --init
   ```

3. Make sure `"module": "esnext"` and `"target": "es2020"` are set in `tsconfig.json`.

4. Add `.env.example`:
   ```
   DISCORD_WEBHOOK_URL=
   DRY_RUN=1
   ```

---

## 🧩 Implementation Tasks

### 1. Data Model
Create `Lead` interface:
```ts
interface Lead {
  Name: string;
  Email: string;
  Source: string;
  Budget: number;
  Priority?: string;
}
```

### 2. Classification Logic
```ts
function classifyPriority(budget: number): string {
  if (budget > 5000) return "High";
  if (budget > 1000) return "Medium";
  return "Low";
}
```

### 3. Normalization
```ts
function normalizeLead(raw: any): Lead {
  const name = String(raw.Name || "").trim();
  const email = String(raw.Email || "").trim();
  const source = String(raw.Source || "").trim();
  const budget = Number(raw.Budget) || 0;
  const priority = classifyPriority(budget);
  return { Name: name, Email: email, Source: source, Budget: budget, Priority: priority };
}
```

### 4. Alert Function
```ts
import axios from "axios";

async function alertHighLead(lead: Lead, dryRun: boolean, webhook?: string) {
  const message = `[ALERT] High-priority lead: ${lead.Name} (${lead.Email}) source=${lead.Source} budget=${lead.Budget}`;
  if (lead.Priority !== "High") return;
  if (dryRun || !webhook) {
    console.log(message);
  } else {
    await axios.post(webhook, { content: message });
    console.log("Sent Discord alert:", message);
  }
}
```

### 5. Summary Function
```ts
function summarize(leads: Lead[]): { High: number; Medium: number; Low: number } {
  const result = { High: 0, Medium: 0, Low: 0 };
  for (const l of leads) {
    if (l.Priority === "High") result.High++;
    else if (l.Priority === "Medium") result.Medium++;
    else result.Low++;
  }
  return result;
}
```

### 6. File Output
```ts
import { writeFile } from "fs/promises";

async function saveOutputs(leads: Lead[], summary: { High: number; Medium: number; Low: number }) {
  await writeFile("storage.json", JSON.stringify(leads, null, 2));
  const line = `${summary.High} high, ${summary.Medium} medium, ${summary.Low} low leads`;
  await writeFile("report.txt", line);
  console.log("Summary:", line);
}
```

### 7. Input Options
Use `yargs` or simple `process.argv` parsing to handle:
- `--csv <path>`
- `--json <inline JSON>`
- `--stdin`
- `--dry-run`

Use **PapaParse** for CSV files.

Example:
```bash
npx ts-node main.ts --csv sample_leads.csv --dry-run
```

---

## 🌱 Environment Variables
Load from `.env` (using `dotenv`):
```
DISCORD_WEBHOOK_URL=
DRY_RUN=1
```

---

## 💻 Example Run
```bash
npx ts-node main.ts --json '[{"Name":"Dana","Email":"d@x","Source":"FB","Budget":6001}]'
```
Output:
```
[ALERT] High-priority lead: Dana (d@x) source=FB budget=6001
Summary: 1 high, 0 medium, 0 low leads
```

Creates:
- `storage.json`
- `report.txt`

---

## 🧪 Verification Against Python
After running both:
```bash
python main.py --csv sample_leads.csv --dry-run
npx ts-node main.ts --csv sample_leads.csv --dry-run
```
Both outputs should have identical classifications and summary lines.

---

## ⚙️ Optional Improvements
- Add Gmail / WhatsApp API integration (dry-run prints message).
- Add HTML dashboard `summary.html` showing results visually.
- Validate email formats and skip invalid leads.

---

## 🧾 Documentation
When done, create a `README.md`:
- Describe setup (Python + Node environments).
- Show run examples.
- Mention that the Node.js version was **generated and refined using Cursor AI**.
- Include screenshots (Base44 flow + console logs).

---

## ✅ Deliverables
- `main.ts`
- `.env.example`
- `sample_leads.csv`
- `storage.json` (auto-generated)
- `report.txt` (auto-generated)
- `README.md` describing both environments.
