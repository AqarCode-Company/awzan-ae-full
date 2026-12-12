import { Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePlatform } from '../../context/PlatformContext';
import { LOCATIONS_DATA } from '../../data/awzanData';
import { Button, SegmentedControl, SelectDropdown, TextInput } from '../ui';

export function DiscoverySearchBar() {
  const { locale, t } = usePlatform();
  const navigate = useNavigate();

  const [transactionType, setTransactionType] = useState<'buy' | 'rent' | 'off-plan'>('buy');
  const [category, setCategory] = useState('all');
  const [location, setLocation] = useState('all');
  const [maxPrice, setMaxPrice] = useState('');
  const [bedrooms, setBedrooms] = useState('all');
  const [keyword, setKeyword] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('transactionType', transactionType);
    if (category !== 'all') params.set('category', category);
    if (location !== 'all') params.set('location', location);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (bedrooms !== 'all') params.set('bedrooms', bedrooms);
    if (keyword.trim()) params.set('q', keyword.trim());
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] p-4 sm:p-6 shadow-sm space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <SegmentedControl<'buy' | 'rent' | 'off-plan'>
          ariaLabel="Transaction type"
          value={transactionType}
          onChange={setTransactionType}
          options={[
            { value: 'buy', label: t.search.buy },
            { value: 'rent', label: t.search.rent },
            { value: 'off-plan', label: t.search.offPlan },
          ]}
        />

        <span className="text-xs text-[var(--awzan-ink-muted)]">
          {t.hero.experienceMarker}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end">
        <div className="lg:col-span-3">
          <SelectDropdown
            label={t.search.location}
            value={location}
            onChange={setLocation}
            options={[
              { value: 'all', label: t.search.allLocations },
              ...LOCATIONS_DATA.map((loc) => ({ value: loc.slug, label: loc.name[locale] })),
            ]}
          />
        </div>

        <div className="lg:col-span-2">
          <SelectDropdown
            label={t.search.propertyType}
            value={category}
            onChange={setCategory}
            options={[
              { value: 'all', label: t.search.allTypes },
              { value: 'villa', label: locale === 'ar' ? 'فيلا' : 'Villa' },
              { value: 'apartment', label: locale === 'ar' ? 'شقة' : 'Apartment' },
              { value: 'penthouse', label: locale === 'ar' ? 'بنتهاوس' : 'Penthouse' },
              { value: 'townhouse', label: locale === 'ar' ? 'تاون هاوس' : 'Townhouse' },
            ]}
          />
        </div>

        <div className="lg:col-span-2">
          <SelectDropdown
            label={t.search.budget}
            value={maxPrice}
            onChange={setMaxPrice}
            options={[
              { value: '', label: t.search.anyBudget },
              { value: '2500000', label: 'AED 2,500,000' },
              { value: '5000000', label: 'AED 5,000,000' },
              { value: '10000000', label: 'AED 10,000,000' },
              { value: '20000000', label: 'AED 20,000,000' },
              { value: '30000000', label: 'AED 30,000,000' },
            ]}
          />
        </div>

        <div className="lg:col-span-2">
          <SelectDropdown
            label={t.search.bedrooms}
            value={bedrooms}
            onChange={setBedrooms}
            options={[
              { value: 'all', label: t.search.anyBeds },
              { value: '1', label: '1+' },
              { value: '2', label: '2+' },
              { value: '3', label: '3+' },
              { value: '4', label: '4+' },
              { value: '5', label: '5+' },
            ]}
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3 flex items-end gap-2">
          <div className="flex-1 min-w-0">
            <TextInput
              label={locale === 'ar' ? 'كلمة مفتاحية' : 'Keyword'}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={t.search.keywordPlaceholder}
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            size="md"
            className="h-11"
            leftIcon={<Search className="w-4 h-4" aria-hidden="true" />}
          >
            <span className="hidden sm:inline">{t.search.searchBtn}</span>
          </Button>
        </div>
      </div>
    </form>
  );
}
