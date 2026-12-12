import {
  AMENITIES_DATA,
  CONTENT_MIGRATION_INVENTORY,
  DEVELOPERS_DATA,
  LOCATIONS_DATA,
  SAMPLE_PROPERTIES_DATA,
  SERVICES_DATA,
  VERIFIED_CONTACT,
} from '../../src/data/awzanData.ts';

export function getSiteConfiguration() {
  return {
    contact: VERIFIED_CONTACT,
    amenities: AMENITIES_DATA,
    migrationAudit: CONTENT_MIGRATION_INVENTORY,
  };
}

export function listLocations() {
  return LOCATIONS_DATA.map((location) => ({
    ...location,
    samplePropertyCount: SAMPLE_PROPERTIES_DATA.filter((property) => property.locationSlug === location.slug).length,
  }));
}

export function getLocationBySlug(slug: string) {
  const location = LOCATIONS_DATA.find((item) => item.slug === slug);
  if (!location) return null;
  return {
    location,
    properties: SAMPLE_PROPERTIES_DATA.filter((property) => property.locationSlug === location.slug),
  };
}

export function listDevelopers() {
  return DEVELOPERS_DATA.map((developer) => ({
    ...developer,
    samplePropertyCount: SAMPLE_PROPERTIES_DATA.filter((property) => property.developerSlug === developer.slug).length,
  }));
}

export function getDeveloperBySlug(slug: string) {
  const developer = DEVELOPERS_DATA.find((item) => item.slug === slug);
  if (!developer) return null;
  return {
    developer,
    properties: SAMPLE_PROPERTIES_DATA.filter((property) => property.developerSlug === developer.slug),
  };
}

export function listServices() {
  return SERVICES_DATA;
}

export function getServiceBySlug(slug: string) {
  const service = SERVICES_DATA.find((item) => item.slug === slug);
  return service ? { service } : null;
}

export function getArchitectureSummary(storedInquiriesCount: number) {
  return {
    serviceCount: SERVICES_DATA.length,
    locationCount: LOCATIONS_DATA.length,
    developerCount: DEVELOPERS_DATA.length,
    samplePropertyCount: SAMPLE_PROPERTIES_DATA.length,
    auditRecordsCount: CONTENT_MIGRATION_INVENTORY.length,
    storedInquiriesCount,
    rbacRoles: ['SuperAdmin', 'ContentManager', 'PropertyAdvisor', 'LeadCoordinator'],
  };
}
