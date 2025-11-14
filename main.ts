import 'dotenv/config';
import fs from 'fs';
import { writeFile } from 'fs/promises';
import Papa from 'papaparse';
import axios from 'axios';
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';

// ============================================================================
// Types
// ============================================================================

interface Lead {
  Name: string;
  Email: string;
  Source: string;
  Budget: number;
  Priority?: string;
}

interface RejectedLead {
  Name: string;
  Email: string;
  Source: string;
  Budget: number;
  Reason: string;
}

interface PrioritySummary {
  High: number;
  Medium: number;
  Low: number;
}

// ============================================================================
// Validation
// ============================================================================

/**
 * Validates an email address using a standard regex pattern.
 * @param email - The email string to validate
 * @returns true if the email is valid, false otherwise
 */
function isValidEmail(email: string): boolean {
  if (!email || email.trim().length === 0) {
    return false;
  }
  // Standard email regex pattern
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

// ============================================================================
// Lead Processing
// ============================================================================

/**
 * Classifies a lead's priority based on budget amount.
 * @param budget - The budget amount
 * @returns Priority level: 'High', 'Medium', or 'Low'
 */
function classifyPriority(budget: number): string {
  if (budget > 5000) return 'High';
  if (budget > 1000) return 'Medium';
  return 'Low';
}

/**
 * Normalizes raw lead data and validates it.
 * @param raw - Raw lead data from input
 * @returns Object with normalized lead and validation status
 */
function normalizeLead(raw: any): { lead: Lead | null; rejected: RejectedLead | null } {
  const name = String(raw.Name ?? '').trim();
  const email = String(raw.Email ?? '').trim();
  const source = String(raw.Source ?? '').trim();
  const budgetNum = Number(raw.Budget ?? 0);
  const budget = Number.isFinite(budgetNum) ? budgetNum : 0;
  
  // Validate email
  if (!isValidEmail(email)) {
    return {
      lead: null,
      rejected: {
        Name: name,
        Email: email,
        Source: source,
        Budget: budget,
        Reason: 'Invalid email address'
      }
    };
  }
  
  const priority = classifyPriority(budget);
  const lead: Lead = {
    Name: name,
    Email: email,
    Source: source,
    Budget: budget,
    Priority: priority
  };
  
  return { lead, rejected: null };
}

// ============================================================================
// Alerting
// ============================================================================

/**
 * Sends an alert for high-priority leads via Discord webhook or console.
 * @param lead - The lead to alert about
 * @param dryRun - If true, only log to console without sending webhook
 * @param webhook - Optional Discord webhook URL
 */
async function alertHighLead(lead: Lead, dryRun: boolean, webhook?: string): Promise<void> {
  if (lead.Priority !== 'High') {
    return;
  }
  
  const message = `[ALERT] High-priority lead: ${lead.Name} (${lead.Email}) source=${lead.Source} budget=${lead.Budget}`;
  
  if (dryRun || !webhook) {
    console.log(message);
    return;
  }
  
  try {
    await axios.post(webhook, { content: message });
  } catch (error: any) {
    console.error('Failed to send Discord alert:', error?.message || error);
    console.log('Falling back to console:', message);
  }
}

// ============================================================================
// Summary & Statistics
// ============================================================================

/**
 * Calculates a summary of leads by priority level.
 * @param leads - Array of valid leads
 * @returns Summary object with counts for each priority level
 */
function summarize(leads: Lead[]): PrioritySummary {
  const summary: PrioritySummary = { High: 0, Medium: 0, Low: 0 };
  
  for (const lead of leads) {
    if (lead.Priority === 'High') {
      summary.High++;
    } else if (lead.Priority === 'Medium') {
      summary.Medium++;
    } else {
      summary.Low++;
    }
  }
  
  return summary;
}

// ============================================================================
// File I/O
// ============================================================================

/**
 * Saves processed leads and summary to output files.
 * @param leads - Array of valid leads to save
 * @param rejected - Array of rejected leads to save
 * @param summary - Priority summary statistics
 */
async function saveOutputs(
  leads: Lead[],
  rejected: RejectedLead[],
  summary: PrioritySummary
): Promise<void> {
  // Save valid leads
  await writeFile('storage.json', JSON.stringify(leads, null, 2), 'utf-8');
  
  // Save rejected leads
  await writeFile('rejected.json', JSON.stringify(rejected, null, 2), 'utf-8');
  
  // Save summary report
  const reportLine = `${summary.High} high, ${summary.Medium} medium, ${summary.Low} low leads`;
  await writeFile('report.txt', reportLine + '\n', 'utf-8');
  
  console.log('Summary:', reportLine);
  if (rejected.length > 0) {
    console.log(`Rejected: ${rejected.length} invalid lead(s) saved to rejected.json`);
  }
}

/**
 * Loads and parses a CSV file into an array of records.
 * @param path - Path to the CSV file
 * @returns Promise resolving to an array of parsed records
 */
function loadCsv(path: string): Promise<any[]> {
  const file = fs.readFileSync(path, 'utf-8');
  
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      dynamicTyping: false,
      skipEmptyLines: true,
      complete: (result: any) => resolve(result.data as any[]),
      error: (error: any) => reject(error)
    });
  });
}

// ============================================================================
// Input Parsing
// ============================================================================

/**
 * Parses command-line arguments and loads input data from various sources.
 * @returns Object containing parsed records and configuration
 */
async function parseInput(): Promise<{ records: any[]; dryRun: boolean; webhook: string }> {
  const argv = await yargs(hideBin(process.argv))
    .option('csv', {
      type: 'string',
      describe: 'Path to CSV file'
    })
    .option('json', {
      type: 'string',
      describe: 'Inline JSON array/object of leads'
    })
    .option('stdin', {
      type: 'boolean',
      default: false,
      describe: 'Read JSON from STDIN'
    })
    .option('dry-run', {
      type: 'boolean',
      default: process.env.DRY_RUN !== '0',
      describe: 'Avoid external network sends'
    })
    .help()
    .parse();

  const dryRun = Boolean(argv['dry-run']);
  const webhook = process.env.DISCORD_WEBHOOK_URL || '';
  let records: any[] = [];

  // Load data from CSV file
  if (argv.csv) {
    records = await loadCsv(String(argv.csv));
  }
  // Load data from inline JSON argument
  else if (argv.json) {
    const parsed = JSON.parse(String(argv.json));
    records = Array.isArray(parsed) ? parsed : [parsed];
  }
  // Load data from STDIN
  else if (argv.stdin) {
    const raw = fs.readFileSync(0, 'utf-8');
    const parsed = JSON.parse(raw);
    records = Array.isArray(parsed) ? parsed : [parsed];
  }
  // No input provided
  else {
    console.error('No input provided. Use --csv, --json, or --stdin.');
    process.exit(1);
  }

  return { records, dryRun, webhook };
}

// ============================================================================
// Main Execution
// ============================================================================

/**
 * Main function that orchestrates the lead processing workflow.
 */
async function main(): Promise<void> {
  // Parse input and configuration
  const { records, dryRun, webhook } = await parseInput();

  // Process and separate valid and rejected leads
  const validLeads: Lead[] = [];
  const rejectedLeads: RejectedLead[] = [];

  for (const record of records) {
    const { lead, rejected } = normalizeLead(record);
    
    if (lead) {
      validLeads.push(lead);
    }
    
    if (rejected) {
      rejectedLeads.push(rejected);
    }
  }

  // Send alerts for high-priority leads
  for (const lead of validLeads) {
    await alertHighLead(lead, dryRun, webhook);
  }

  // Generate summary and save outputs
  const summary = summarize(validLeads);
  await saveOutputs(validLeads, rejectedLeads, summary);

  // Output final JSON result (maintaining original behavior)
  console.log(JSON.stringify({ leads: validLeads, summary }, null, 2));
}

// ============================================================================
// Entry Point
// ============================================================================

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
