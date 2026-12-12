import { JsonLeadRepository } from './repositories/json-lead.repository.ts';
import { StaticPropertyRepository } from './repositories/static-property.repository.ts';
import { createLeadService } from './services/lead.service.ts';
import { createPropertyService } from './services/property.service.ts';

const propertyRepository = new StaticPropertyRepository();
const leadRepository = new JsonLeadRepository();

/** Composition root: concrete persistence adapters are wired here, not in services. */
export const propertyService = createPropertyService(propertyRepository);
export const leadService = createLeadService(leadRepository);
