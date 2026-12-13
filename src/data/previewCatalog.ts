import { SAMPLE_PROPERTIES_DATA } from './awzanData.ts';

export function searchPreviewCatalog(query: Record<string, string | undefined>) {
  const {
    transactionType,
    location,
    category,
    minPrice,
    maxPrice,
    bedrooms,
    bathrooms,
    minArea,
    furnishing,
    completionStatus,
    developer,
    q,
    sort = 'featured',
    page = '1',
    limit = '9',
    mode = 'sample',
  } = query;

  if (mode === 'live-empty') {
    return {
      items: [],
      total: 0,
      page: 1,
      totalPages: 1,
      dataMode: 'live-empty',
      notice:
        'This preview has no live property feed. Switch to the sample portfolio to browse examples.',
    };
  }

  let results = [...SAMPLE_PROPERTIES_DATA];

  if (transactionType && transactionType !== 'all') {
    if (transactionType === 'off-plan') {
      results = results.filter((p) => p.completionStatus === 'off-plan' || p.transactionType === 'off-plan');
    } else {
      results = results.filter((p) => p.transactionType === transactionType);
    }
  }

  if (location && location !== 'all') {
    results = results.filter((p) => p.locationSlug === location);
  }

  if (category && category !== 'all') {
    results = results.filter((p) => p.propertyType === category);
  }

  if (developer && developer !== 'all') {
    results = results.filter((p) => p.developerSlug === developer);
  }

  if (furnishing && furnishing !== 'all') {
    results = results.filter((p) => p.furnishing === furnishing);
  }

  if (completionStatus && completionStatus !== 'all') {
    results = results.filter((p) => p.completionStatus === completionStatus);
  }

  if (minPrice && !Number.isNaN(Number(minPrice))) {
    results = results.filter((p) => p.price >= Number(minPrice));
  }

  if (maxPrice && !Number.isNaN(Number(maxPrice))) {
    results = results.filter((p) => p.price <= Number(maxPrice));
  }

  if (bedrooms && bedrooms !== 'all' && !Number.isNaN(Number(bedrooms))) {
    results = results.filter((p) => p.bedrooms >= Number(bedrooms));
  }

  if (bathrooms && bathrooms !== 'all' && !Number.isNaN(Number(bathrooms))) {
    results = results.filter((p) => p.bathrooms >= Number(bathrooms));
  }

  if (minArea && !Number.isNaN(Number(minArea))) {
    results = results.filter((p) => p.areaSqFt >= Number(minArea));
  }

  if (q && q.trim().length > 0) {
    const needle = q.trim().toLowerCase();
    results = results.filter(
      (p) =>
        p.title.en.toLowerCase().includes(needle) ||
        p.title.ar.toLowerCase().includes(needle) ||
        p.locationName.en.toLowerCase().includes(needle) ||
        p.locationName.ar.toLowerCase().includes(needle) ||
        p.developerName.en.toLowerCase().includes(needle) ||
        p.developerName.ar.toLowerCase().includes(needle) ||
        p.description.en.toLowerCase().includes(needle)
    );
  }

  if (sort === 'price-asc') {
    results.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    results.sort((a, b) => b.price - a.price);
  } else if (sort === 'area-desc') {
    results.sort((a, b) => b.areaSqFt - a.areaSqFt);
  } else {
    results.sort((a, b) => Number(b.featured) - Number(a.featured));
  }

  const pageNum = Math.max(1, Number.isFinite(Number(page)) ? Math.trunc(Number(page)) : 1);
  const limitNum = Math.min(24, Math.max(1, Math.trunc(Number(limit)) || 9));
  const total = results.length;
  const totalPages = Math.max(1, Math.ceil(total / limitNum));
  const startIdx = (pageNum - 1) * limitNum;
  const paginated = results.slice(startIdx, startIdx + limitNum);

  return {
    items: paginated,
    total,
    page: pageNum,
    totalPages,
    dataMode: 'sample-showcase',
  };
}

export function getPreviewProperty(slug: string) {
  const property = SAMPLE_PROPERTIES_DATA.find((record) => record.slug === slug);
  if (!property) return null;
  const similar = SAMPLE_PROPERTIES_DATA.filter((record) => record.slug !== slug &&
    (record.locationSlug === property.locationSlug || record.transactionType === property.transactionType)).slice(0, 3);
  return { property, similar };
}
