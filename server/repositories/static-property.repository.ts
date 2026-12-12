import { SAMPLE_PROPERTIES_DATA } from '../../src/data/awzanData.ts';
import type { PropertyRecord } from '../../src/types/awzan.ts';
import type { IPropertyRepository } from './interfaces/property.repository.ts';

/** Read-only adapter over the existing curated property catalogue. */
export class StaticPropertyRepository implements IPropertyRepository {
  getAll(): PropertyRecord[] {
    return [...SAMPLE_PROPERTIES_DATA];
  }

  getBySlug(slug: string): PropertyRecord | undefined {
    return SAMPLE_PROPERTIES_DATA.find((property) => property.slug === slug);
  }
}
