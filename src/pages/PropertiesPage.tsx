import { LayoutGrid, List, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/common/PageHeader';
import { SeoHead } from '../components/common/SeoHead';
import { StaggerCard, StaggerGrid } from '../components/motion/MotionPrimitives';
import { CurrencySelector } from '../components/properties/CurrencySelector';
import { PropertyCard } from '../components/properties/PropertyCard';
import { Button, EmptyState, SegmentedControl, SelectDropdown, TextInput } from '../components/ui';
import { usePlatform } from '../context/PlatformContext';
import { DEVELOPERS_DATA, LOCATIONS_DATA } from '../data/awzanData';
import type { PropertyRecord } from '../types/awzan';

interface PropertiesPageProps {
  presetTransaction?: 'buy' | 'rent';
}

export function PropertiesPage({ presetTransaction }: PropertiesPageProps) {
  const { locale, t } = usePlatform();
  const [searchParams, setSearchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<PropertyRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const transactionType = presetTransaction || searchParams.get('transactionType') || 'all';
  const location = searchParams.get('location') || 'all';
  const category = searchParams.get('category') || 'all';
  const developer = searchParams.get('developer') || 'all';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const bedrooms = searchParams.get('bedrooms') || 'all';
  const bathrooms = searchParams.get('bathrooms') || 'all';
  const minArea = searchParams.get('minArea') || '';
  const furnishing = searchParams.get('furnishing') || 'all';
  const completionStatus = searchParams.get('completionStatus') || 'all';
  const q = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || 'featured';
  const page = Number(searchParams.get('page') || '1') || 1;
  const dataMode = searchParams.get('mode') === 'live-empty' ? 'live-empty' : 'sample';

  const activeFiltersCount = [
    transactionType !== 'all' && !presetTransaction,
    location !== 'all',
    category !== 'all',
    developer !== 'all',
    Boolean(minPrice),
    Boolean(maxPrice),
    bedrooms !== 'all',
    bathrooms !== 'all',
    Boolean(minArea),
    furnishing !== 'all',
    completionStatus !== 'all',
    Boolean(q),
  ].filter(Boolean).length;

  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key !== 'page') {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const resetAllFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const apiParams = new URLSearchParams();
    if (transactionType !== 'all') apiParams.set('transactionType', transactionType);
    if (location !== 'all') apiParams.set('location', location);
    if (category !== 'all') apiParams.set('category', category);
    if (developer !== 'all') apiParams.set('developer', developer);
    if (minPrice) apiParams.set('minPrice', minPrice);
    if (maxPrice) apiParams.set('maxPrice', maxPrice);
    if (bedrooms !== 'all') apiParams.set('bedrooms', bedrooms);
    if (bathrooms !== 'all') apiParams.set('bathrooms', bathrooms);
    if (minArea) apiParams.set('minArea', minArea);
    if (furnishing !== 'all') apiParams.set('furnishing', furnishing);
    if (completionStatus !== 'all') apiParams.set('completionStatus', completionStatus);
    if (q) apiParams.set('q', q);
    apiParams.set('sort', sort);
    apiParams.set('page', String(page));
    apiParams.set('limit', '6');
    apiParams.set('mode', dataMode);

    fetch(`/api/properties?${apiParams.toString()}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load properties');
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        setItems(data.items || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      })
      .catch(() => {
        if (active) {
          setError(
            locale === 'ar'
              ? 'تعذر تحميل العقارات حالياً. يرجى المحاولة مجدداً.'
              : 'Unable to load property listings right now.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    transactionType,
    location,
    category,
    developer,
    minPrice,
    maxPrice,
    bedrooms,
    bathrooms,
    minArea,
    furnishing,
    completionStatus,
    q,
    sort,
    page,
    dataMode,
    locale,
  ]);

  const pageTitle =
    presetTransaction === 'buy'
      ? locale === 'ar'
        ? 'عقارات للبيع في الإمارات'
        : 'Properties for Sale in the UAE'
      : presetTransaction === 'rent'
        ? locale === 'ar'
          ? 'عقارات للإيجار في الإمارات'
          : 'Properties for Rent in the UAE'
        : locale === 'ar'
          ? 'استكشاف المحفظة العقارية'
          : 'Property Discovery';

  return (
    <div>
      <SeoHead
        title={pageTitle}
        description={
          locale === 'ar'
            ? 'ابحث وقارن بين العقارات في نخلة جميرا ودبي مارينا ودبي هيلز استيت ووسط مدينة دبي وجزيرة ياس.'
            : 'Filter and compare residential opportunities across Palm Jumeirah, Dubai Marina, Dubai Hills Estate, Town Square, Downtown Dubai, and Yas Island.'
        }
      />

      <PageHeader
        title={pageTitle}
        subtitle={
          locale === 'ar'
            ? 'تصفح نماذج العرض المرتبطة بالمناطق والمطورين المعتمدين، أو استعرض حالة القوائم الحية وتواصل مباشرة مع مستشاري أوزان.'
            : 'Filter illustrative portfolio records across verified UAE communities or inspect live MLS readiness and request verified units directly.'
        }
        breadcrumbs={[{ label: t.nav.properties }]}
      />

      <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-8 sm:py-10 space-y-6 sm:space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[var(--awzan-border)]">
          <div className="flex flex-wrap items-center gap-3">
            <SegmentedControl<'sample' | 'live-empty'>
              ariaLabel="Inventory view mode"
              value={dataMode}
              onChange={(mode) => updateFilter('mode', mode)}
              options={[
                { value: 'sample', label: t.property.liveModeToggleSample },
                { value: 'live-empty', label: t.property.liveModeToggleEmpty },
              ]}
            />

            <span className="text-xs text-[var(--awzan-ink-muted)] tabular-nums">
              {total}{' '}
              {locale === 'ar' ? 'نتيجة' : total === 1 ? 'listing' : 'listings'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              className="lg:hidden h-[38px]"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              aria-expanded={mobileFiltersOpen}
              leftIcon={<SlidersHorizontal className="w-3.5 h-3.5 text-[#C5A939]" />}
            >
              <span>{locale === 'ar' ? 'تصفية' : 'Filters'}</span>
              {activeFiltersCount > 0 && (
                <span className="tabular-nums text-[11px] text-[var(--awzan-gold-text)]">
                  ({activeFiltersCount})
                </span>
              )}
            </Button>

            <CurrencySelector variant="dropdown" />

            <div className="w-44">
              <SelectDropdown
                size="sm"
                ariaLabel="Sort properties"
                value={sort}
                onChange={(val) => updateFilter('sort', val)}
                options={[
                  { value: 'featured', label: locale === 'ar' ? 'المميزة أولاً' : 'Featured First' },
                  { value: 'price-asc', label: locale === 'ar' ? 'السعر: الأقل أولاً' : 'Price: Low to High' },
                  { value: 'price-desc', label: locale === 'ar' ? 'السعر: الأعلى أولاً' : 'Price: High to Low' },
                  { value: 'area-desc', label: locale === 'ar' ? 'المساحة: الأكبر أولاً' : 'Area: Largest First' },
                ]}
              />
            </div>

            <div className="hidden sm:inline-flex items-center rounded-md border border-[var(--awzan-border)] bg-[var(--awzan-surface)] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-sm ${
                  viewMode === 'grid'
                    ? 'bg-[var(--awzan-surface-muted)] text-[var(--awzan-ink)]'
                    : 'text-[var(--awzan-ink-muted)]'
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-sm ${
                  viewMode === 'list'
                    ? 'bg-[var(--awzan-surface-muted)] text-[var(--awzan-ink)]'
                    : 'text-[var(--awzan-ink-muted)]'
                }`}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside
            className={`${
              mobileFiltersOpen ? 'block' : 'hidden'
            } lg:block lg:col-span-3 rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] p-5 space-y-4`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--awzan-ink)]">
                {locale === 'ar' ? 'تصفية النتائج' : 'Refine Results'}
              </h2>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 text-xs text-[var(--awzan-gold-text)] hover:underline"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>{t.property.resetFilters}</span>
              </button>
            </div>

            <TextInput
              inputSize="sm"
              label={locale === 'ar' ? 'بحث نصي' : 'Keyword'}
              value={q}
              onChange={(e) => updateFilter('q', e.target.value)}
              placeholder={t.search.keywordPlaceholder}
              leadingIcon={<Search className="w-3.5 h-3.5" />}
            />

            {!presetTransaction && (
              <SelectDropdown
                size="sm"
                label={locale === 'ar' ? 'نوع المعاملة' : 'Transaction'}
                value={transactionType}
                onChange={(val) => updateFilter('transactionType', val)}
                options={[
                  { value: 'all', label: t.search.allTypes },
                  { value: 'buy', label: t.search.buy },
                  { value: 'rent', label: t.search.rent },
                  { value: 'off-plan', label: t.search.offPlan },
                ]}
              />
            )}

            <SelectDropdown
              size="sm"
              label={t.search.location}
              value={location}
              onChange={(val) => updateFilter('location', val)}
              options={[
                { value: 'all', label: t.search.allLocations },
                ...LOCATIONS_DATA.map((loc) => ({ value: loc.slug, label: loc.name[locale] })),
              ]}
            />

            <SelectDropdown
              size="sm"
              label={t.search.propertyType}
              value={category}
              onChange={(val) => updateFilter('category', val)}
              options={[
                { value: 'all', label: t.search.allTypes },
                { value: 'villa', label: locale === 'ar' ? 'فيلا' : 'Villa' },
                { value: 'apartment', label: locale === 'ar' ? 'شقة' : 'Apartment' },
                { value: 'penthouse', label: locale === 'ar' ? 'بنتهاوس' : 'Penthouse' },
                { value: 'townhouse', label: locale === 'ar' ? 'تاون هاوس' : 'Townhouse' },
              ]}
            />

            <SelectDropdown
              size="sm"
              label={t.property.developer}
              value={developer}
              onChange={(val) => updateFilter('developer', val)}
              options={[
                { value: 'all', label: locale === 'ar' ? 'جميع المطورين' : 'All Developers' },
                ...DEVELOPERS_DATA.map((dev) => ({ value: dev.slug, label: dev.name[locale] })),
              ]}
            />

            <div className="grid grid-cols-2 gap-2">
              <TextInput
                inputSize="sm"
                type="number"
                label={locale === 'ar' ? 'أدنى سعر' : 'Min AED'}
                value={minPrice}
                onChange={(e) => updateFilter('minPrice', e.target.value)}
                placeholder="0"
                className="tabular-nums"
              />
              <TextInput
                inputSize="sm"
                type="number"
                label={locale === 'ar' ? 'أقصى سعر' : 'Max AED'}
                value={maxPrice}
                onChange={(e) => updateFilter('maxPrice', e.target.value)}
                placeholder="30000000"
                className="tabular-nums"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <SelectDropdown
                size="sm"
                label={t.search.bedrooms}
                value={bedrooms}
                onChange={(val) => updateFilter('bedrooms', val)}
                options={[
                  { value: 'all', label: t.search.anyBeds },
                  { value: '1', label: '1+' },
                  { value: '2', label: '2+' },
                  { value: '3', label: '3+' },
                  { value: '4', label: '4+' },
                  { value: '5', label: '5+' },
                ]}
              />
              <SelectDropdown
                size="sm"
                label={t.property.bathrooms}
                value={bathrooms}
                onChange={(val) => updateFilter('bathrooms', val)}
                options={[
                  { value: 'all', label: t.search.anyBeds },
                  { value: '2', label: '2+' },
                  { value: '3', label: '3+' },
                  { value: '4', label: '4+' },
                  { value: '5', label: '5+' },
                ]}
              />
            </div>

            <TextInput
              inputSize="sm"
              type="number"
              label={locale === 'ar' ? 'الحد الأدنى للمساحة (قدم²)' : 'Min Area (Sq.Ft.)'}
              value={minArea}
              onChange={(e) => updateFilter('minArea', e.target.value)}
              placeholder="1000"
              className="tabular-nums"
            />

            <SelectDropdown
              size="sm"
              label={locale === 'ar' ? 'التأثيث' : 'Furnishing'}
              value={furnishing}
              onChange={(val) => updateFilter('furnishing', val)}
              options={[
                { value: 'all', label: locale === 'ar' ? 'الكل' : 'Any' },
                { value: 'furnished', label: locale === 'ar' ? 'مفروشة' : 'Furnished' },
                { value: 'semi-furnished', label: locale === 'ar' ? 'نصف مفروشة' : 'Semi-Furnished' },
                { value: 'unfurnished', label: locale === 'ar' ? 'غير مفروشة' : 'Unfurnished' },
              ]}
            />

            <SelectDropdown
              size="sm"
              label={locale === 'ar' ? 'حالة الإنجاز' : 'Completion Status'}
              value={completionStatus}
              onChange={(val) => updateFilter('completionStatus', val)}
              options={[
                { value: 'all', label: locale === 'ar' ? 'الكل' : 'All' },
                { value: 'ready', label: locale === 'ar' ? 'جاهز للسكن' : 'Ready' },
                { value: 'off-plan', label: locale === 'ar' ? 'قيد الإنشاء' : 'Off-Plan' },
              ]}
            />
          </aside>

          <div className="lg:col-span-9 space-y-6">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-96 rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] animate-pulse"
                  />
                ))}
              </div>
            ) : error ? (
              <EmptyState
                title={locale === 'ar' ? 'تعذر التحميل' : 'Unable to Load'}
                description={error}
                actions={
                  <Button variant="primary" size="md" onClick={() => updateFilter('mode', 'sample')}>
                    {t.property.resetFilters}
                  </Button>
                }
              />
            ) : items.length === 0 ? (
              <EmptyState
                title={
                  dataMode === 'live-empty'
                    ? t.property.emptyTitle
                    : locale === 'ar'
                      ? 'لا توجد نتائج مطابقة لخيارات البحث'
                      : 'No Matching Sample Records Found'
                }
                description={
                  dataMode === 'live-empty'
                    ? t.property.emptyDesc
                    : locale === 'ar'
                      ? 'جرّب تعديل المرشحات أو إعادة ضبط البحث لعرض جميع نماذج العرض المتاحة.'
                      : 'Try adjusting your filters or resetting search parameters to inspect all available showcase records.'
                }
                actions={
                  <>
                    {dataMode === 'live-empty' ? (
                      <Button variant="primary" size="md" onClick={() => updateFilter('mode', 'sample')}>
                        {t.property.showSampleBtn}
                      </Button>
                    ) : (
                      <Button variant="primary" size="md" onClick={resetAllFilters}>
                        {t.property.resetFilters}
                      </Button>
                    )}
                    <Link
                      to="/contact"
                      className="inline-flex items-center justify-center px-5 py-2.5 rounded-md text-xs font-semibold border border-[var(--awzan-border)] text-[var(--awzan-ink)] hover:border-[#C5A939] min-h-[42px]"
                    >
                      {t.nav.contact}
                    </Link>
                  </>
                }
              />
            ) : (
              <>
                <StaggerGrid
                  key={`${page}-${sort}-${dataMode}-${viewMode}-${items.map((p) => p.id).join(',')}`}
                  immediate
                  staggerDelay={0.075}
                  className={
                    viewMode === 'list'
                      ? 'space-y-5'
                      : 'grid grid-cols-1 md:grid-cols-2 gap-6'
                  }
                >
                  {items.map((property) => (
                    <StaggerCard key={property.id}>
                      <PropertyCard property={property} view={viewMode} />
                    </StaggerCard>
                  ))}
                </StaggerGrid>

                {totalPages > 1 && (
                  <div className="pt-4 flex items-center justify-center gap-2">
                    {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => updateFilter('page', String(p))}
                        className={`w-10 h-10 rounded-md text-xs font-semibold tabular-nums border transition-colors ${
                          page === p
                            ? 'bg-[var(--awzan-accent-surface)] text-[var(--awzan-accent-ink)] border-transparent'
                            : 'border-[var(--awzan-border)] bg-[var(--awzan-surface)] text-[var(--awzan-ink)] hover:border-[#C5A939]'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
