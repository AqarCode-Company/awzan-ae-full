import { readStoredLeads, writeStoredLead, type StoredLead } from '../storage/leadStore.ts';
import type { ILeadRepository } from './interfaces/lead.repository.ts';

/** Local JSON adapter. Keeps the current .data/leads.json persistence contract. */
export class JsonLeadRepository implements ILeadRepository {
  getAll(): StoredLead[] {
    return readStoredLeads();
  }

  save(lead: StoredLead): void {
    writeStoredLead(lead);
  }
}
