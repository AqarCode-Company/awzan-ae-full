import type { PropertyRecord } from '../../../src/types/awzan.ts';

export interface IPropertyRepository {
  getAll(): PropertyRecord[];
  getBySlug(slug: string): PropertyRecord | undefined;
}
