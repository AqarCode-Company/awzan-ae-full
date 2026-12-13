import type { StoredLead } from '../../storage/leadStore.ts';

export interface ILeadRepository {
  getAll(): StoredLead[];
  save(lead: StoredLead): void;
}
