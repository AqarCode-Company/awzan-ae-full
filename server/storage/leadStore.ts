import fs from 'node:fs';
import path from 'node:path';
import type { LeadSubmissionPayload } from '../../src/types/awzan.ts';

export interface StoredLead extends LeadSubmissionPayload {
  id: string;
  submittedAt: string;
  sourceIpHash: string;
}

const dataDirectory = path.resolve(process.cwd(), '.data');
const leadsFile = path.join(dataDirectory, 'leads.json');

/**
 * Reads persisted leads. A missing or malformed local file is treated as empty
 * to preserve the existing development/demo behavior.
 */
export function readStoredLeads(): StoredLead[] {
  try {
    if (!fs.existsSync(leadsFile)) return [];

    const raw = fs.readFileSync(leadsFile, 'utf-8');
    const parsed: unknown = JSON.parse(raw);

    return Array.isArray(parsed) ? (parsed as StoredLead[]) : [];
  } catch {
    return [];
  }
}

/**
 * Persists the newest lead while retaining the existing 500-record cap.
 */
export function writeStoredLead(lead: StoredLead): void {
  fs.mkdirSync(dataDirectory, { recursive: true });

  const existing = readStoredLeads();
  existing.unshift(lead);

  fs.writeFileSync(
    leadsFile,
    JSON.stringify(existing.slice(0, 500), null, 2),
    'utf-8',
  );
}
