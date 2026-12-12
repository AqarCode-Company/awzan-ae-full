export type Locale = 'en' | 'ar';
export type ThemeMode = 'light' | 'dark' | 'system';
export type CurrencyCode = 'AED' | 'USD' | 'EUR' | 'GBP';

export interface CookiePreferences {
  essential: true;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
  consentVersion: string;
}

export interface LocalizedText {
  en: string;
  ar: string;
}

export type TransactionType = 'buy' | 'rent' | 'off-plan';
export type PropertyCategory = 'villa' | 'apartment' | 'penthouse' | 'townhouse' | 'commercial';
export type FurnishingType = 'furnished' | 'unfurnished' | 'semi-furnished';
export type CompletionStatus = 'ready' | 'off-plan';

export interface PropertyRecord {
  id: string;
  slug: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  propertyType: PropertyCategory;
  transactionType: TransactionType;
  price: number;
  currency: 'AED';
  pricePeriod?: LocalizedText;
  bedrooms: number;
  bathrooms: number;
  areaSqFt: number;
  locationId: string;
  locationSlug: string;
  locationName: LocalizedText;
  emirate: LocalizedText;
  developerId: string;
  developerSlug: string;
  developerName: LocalizedText;
  availabilityStatus: 'available' | 'reserved';
  furnishing: FurnishingType;
  completionStatus: CompletionStatus;
  featured: boolean;
  isSample: boolean;
  images: string[];
  amenities: string[];
  floorPlanSpecs: {
    levels: number;
    ceilingHeightMeters: number;
    balconySqFt: number;
    parkingSpaces: number;
    orientation: LocalizedText;
  };
  coordinates: {
    lat: number;
    lng: number;
    districtLabel: LocalizedText;
  };
  publishedAt: string;
}

export interface LocationProfile {
  id: string;
  slug: string;
  name: LocalizedText;
  emirate: LocalizedText;
  summary: LocalizedText;
  editorialOverview: LocalizedText;
  highlights: LocalizedText[];
  image: string;
  verifiedFromOriginal: boolean;
  auditNote?: LocalizedText;
}

export interface DeveloperProfile {
  id: string;
  slug: string;
  name: LocalizedText;
  summary: LocalizedText;
  editorialNote: LocalizedText;
  focusAreas: LocalizedText[];
  headquarters: LocalizedText;
  verifiedFromOriginal: boolean;
  monogram: string;
}

export interface ServiceOffering {
  id: string;
  slug: string;
  number: string;
  title: LocalizedText;
  shortDescription: LocalizedText;
  fullDescription: LocalizedText;
  deliverables: LocalizedText[];
  iconName: 'building' | 'compass' | 'key' | 'landmark';
  image: string;
}

export interface AmenityItem {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  iconName: 'shield' | 'dumbbell' | 'trees' | 'waves' | 'heart' | 'baby' | 'utensils';
}

export interface MigrationAuditRecord {
  id: string;
  originalUrl: string;
  assetType: 'HTML Page' | 'Image Asset' | 'Stylesheet' | 'Contact Endpoint' | 'Brand Color';
  associatedPage: string;
  format: string;
  verificationStatus: 'Verified' | 'Broken / 404' | 'Typo Fixed' | 'Template Placeholder';
  migrationStatus: 'Migrated' | 'Corrected & Migrated' | 'Replaced Locally';
  notes: LocalizedText;
}

export interface LeadSubmissionPayload {
  fullName: string;
  email: string;
  phone: string;
  interestedService: string;
  preferredLocation: string;
  budget: string;
  message: string;
  propertySlug?: string;
  locale: Locale;
}

export interface LeadSubmissionResponse {
  id: string;
  status: 'received';
  submittedAt: string;
  message: string;
}
