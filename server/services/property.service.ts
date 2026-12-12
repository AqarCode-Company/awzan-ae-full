import type { IPropertyRepository } from '../repositories/interfaces/property.repository.ts';

export interface PropertyQuery {
  transactionType?: string;
  location?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  bedrooms?: string;
  bathrooms?: string;
  minArea?: string;
  furnishing?: string;
  completionStatus?: string;
  developer?: string;
  q?: string;
  sort?: string;
  page?: string;
  limit?: string;
  mode?: string;
}

export function createPropertyService(repository: IPropertyRepository) {
  function listProperties(query: PropertyQuery) {
  if (query.mode === 'live-empty') {
    return {
      items: [],
      total: 0,
      page: 1,
      totalPages: 1,
      dataMode: 'live-empty',
      notice:
        'No live MLS/CRM property listings are published yet on awzan.org. Switch to Sample Portfolio Showcase or contact AWZAN advisors directly.',
    };
  }

  let results = repository.getAll();
  const {
    transactionType, location, category, developer, furnishing,
    completionStatus, minPrice, maxPrice, bedrooms, bathrooms,
    minArea, q, sort = 'featured', page = '1', limit = '9',
  } = query;

  if (transactionType && transactionType !== 'all') {
    results = transactionType === 'off-plan'
      ? results.filter((p) => p.completionStatus === 'off-plan' || p.transactionType === 'off-plan')
      : results.filter((p) => p.transactionType === transactionType);
  }
  if (location && location !== 'all') results = results.filter((p) => p.locationSlug === location);
  if (category && category !== 'all') results = results.filter((p) => p.propertyType === category);
  if (developer && developer !== 'all') results = results.filter((p) => p.developerSlug === developer);
  if (furnishing && furnishing !== 'all') results = results.filter((p) => p.furnishing === furnishing);
  if (completionStatus && completionStatus !== 'all') results = results.filter((p) => p.completionStatus === completionStatus);
  if (minPrice && !Number.isNaN(Number(minPrice))) results = results.filter((p) => p.price >= Number(minPrice));
  if (maxPrice && !Number.isNaN(Number(maxPrice))) results = results.filter((p) => p.price <= Number(maxPrice));
  if (bedrooms && bedrooms !== 'all' && !Number.isNaN(Number(bedrooms))) results = results.filter((p) => p.bedrooms >= Number(bedrooms));
  if (bathrooms && bathrooms !== 'all' && !Number.isNaN(Number(bathrooms))) results = results.filter((p) => p.bathrooms >= Number(bathrooms));
  if (minArea && !Number.isNaN(Number(minArea))) results = results.filter((p) => p.areaSqFt >= Number(minArea));

  if (q && q.trim().length > 0) {
    const needle = q.trim().toLowerCase();
    results = results.filter((p) =>
      p.title.en.toLowerCase().includes(needle) ||
      p.title.ar.toLowerCase().includes(needle) ||
      p.locationName.en.toLowerCase().includes(needle) ||
      p.locationName.ar.toLowerCase().includes(needle) ||
      p.developerName.en.toLowerCase().includes(needle) ||
      p.developerName.ar.toLowerCase().includes(needle) ||
      p.description.en.toLowerCase().includes(needle)
    );
  }

  if (sort === 'price-asc') results.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') results.sort((a, b) => b.price - a.price);
  else if (sort === 'area-desc') results.sort((a, b) => b.areaSqFt - a.areaSqFt);
  else results.sort((a, b) => Number(b.featured) - Number(a.featured));

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(24, Math.max(1, Number(limit) || 9));
  const total = results.length;
  const totalPages = Math.max(1, Math.ceil(total / limitNum));
  const startIdx = (pageNum - 1) * limitNum;

  return {
    items: results.slice(startIdx, startIdx + limitNum),
    total,
    page: pageNum,
    totalPages,
    dataMode: 'sample-showcase',
  };
}

function getPropertyBySlug(slug: string) {
  const property = repository.getBySlug(slug);
  if (!property) return null;

  const similar = repository.getAll()
    .filter((item) => item.slug !== property.slug &&
      (item.locationSlug === property.locationSlug || item.transactionType === property.transactionType))
    .slice(0, 3);

  return { property, similar };
}

  return { listProperties, getPropertyBySlug };
  return { listProperties, getPropertyBySlug };
}
