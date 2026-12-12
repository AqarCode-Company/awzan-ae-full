import { Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePlatform } from '../../context/PlatformContext';
import { SAMPLE_PROPERTIES_DATA } from '../../data/awzanData';
import { formatCurrency, formatNumber } from '../../i18n/translations';
import { ArchitecturalImage } from '../common/ArchitecturalImage';
import { EmptyState, ModalDialog, SlideDrawer, useToast } from '../ui';

export function DrawersOverlay() {
  const {
    locale,
    currency,
    dir,
    t,
    favorites,
    toggleFavorite,
    compareIds,
    toggleCompare,
    clearCompare,
    savedDrawerOpen,
    setSavedDrawerOpen,
    compareDrawerOpen,
    setCompareDrawerOpen,
  } = usePlatform();
  const { toast } = useToast();

  const savedItems = SAMPLE_PROPERTIES_DATA.filter((p) => favorites.includes(p.id));
  const compareItems = SAMPLE_PROPERTIES_DATA.filter((p) => compareIds.includes(p.id));

  return (
    <>
      <SlideDrawer
        open={savedDrawerOpen}
        onClose={() => setSavedDrawerOpen(false)}
        title={`${t.preferences.saved} (${savedItems.length})`}
        dir={dir}
        closeLabel={t.nav.close}
      >
        {savedItems.length === 0 ? (
          <EmptyState
            title={locale === 'ar' ? 'لا توجد عقارات محفوظة' : 'No Saved Properties'}
            description={
              locale === 'ar'
                ? 'لم تقم بحفظ أي نماذج عقارية بعد.'
                : 'You have not saved any properties yet.'
            }
            actions={
              <Link
                to="/properties"
                onClick={() => setSavedDrawerOpen(false)}
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-md text-xs font-semibold bg-[var(--awzan-accent-surface)] text-[var(--awzan-accent-ink)]"
              >
                {t.hero.exploreCta}
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {savedItems.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 p-3 rounded-lg border border-[var(--awzan-border)] bg-[var(--awzan-bg)]"
              >
                <div className="w-24 h-20 rounded-md overflow-hidden shrink-0">
                  <ArchitecturalImage src={item.images[0]} alt={item.title[locale]} />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <Link
                    to={`/properties/${item.slug}`}
                    onClick={() => setSavedDrawerOpen(false)}
                    className="block text-sm font-semibold text-[var(--awzan-ink)] truncate hover:text-[var(--awzan-gold-text)]"
                  >
                    {item.title[locale]}
                  </Link>
                  <p className="text-xs text-[var(--awzan-ink-muted)]">
                    {item.locationName[locale]}
                  </p>
                  <p className="text-xs font-bold tabular-nums text-[var(--awzan-ink)]">
                    {formatCurrency(item.price, locale, currency)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFavorite(item.id)}
                  className="self-start p-2 text-[var(--awzan-ink-muted)] hover:text-red-500"
                  aria-label="Remove from saved"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </SlideDrawer>

      <ModalDialog
        open={compareDrawerOpen}
        onClose={() => setCompareDrawerOpen(false)}
        title={`${t.preferences.compare} (${compareItems.length}/3)`}
        closeLabel={t.nav.close}
        headerActions={
          compareItems.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                clearCompare();
                toast.info(locale === 'ar' ? 'تم مسح قائمة المقارنة' : 'Comparison list cleared');
              }}
              className="text-xs text-[var(--awzan-ink-muted)] hover:text-[var(--awzan-ink)] underline"
            >
              {locale === 'ar' ? 'مسح الكل' : 'Clear All'}
            </button>
          ) : undefined
        }
      >
        {compareItems.length === 0 ? (
          <EmptyState
            title={locale === 'ar' ? 'قائمة المقارنة فارغة' : 'Comparison List Empty'}
            description={
              locale === 'ar'
                ? 'أضف حتى ٣ عقارات للمقارنة جنباً إلى جنب.'
                : 'Select up to 3 properties to compare specifications side by side.'
            }
            actions={
              <Link
                to="/properties"
                onClick={() => setCompareDrawerOpen(false)}
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-md text-xs font-semibold bg-[var(--awzan-accent-surface)] text-[var(--awzan-accent-ink)]"
              >
                {t.hero.exploreCta}
              </Link>
            }
          />
        ) : (
          <table className="w-full text-sm border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-[var(--awzan-border)]">
                <th className="py-3 px-4 text-start text-xs font-medium text-[var(--awzan-ink-muted)] w-44">
                  {locale === 'ar' ? 'المواصفة' : 'Specification'}
                </th>
                {compareItems.map((item) => (
                  <th key={item.id} className="py-3 px-4 text-start align-top">
                    <div className="space-y-2">
                      <div className="aspect-[16/10] rounded-md overflow-hidden">
                        <ArchitecturalImage src={item.images[0]} alt={item.title[locale]} />
                      </div>
                      <Link
                        to={`/properties/${item.slug}`}
                        onClick={() => setCompareDrawerOpen(false)}
                        className="block text-sm font-semibold text-[var(--awzan-ink)] hover:text-[var(--awzan-gold-text)]"
                      >
                        {item.title[locale]}
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleCompare(item.id)}
                        className="text-xs text-[var(--awzan-ink-muted)] hover:text-red-500"
                      >
                        {locale === 'ar' ? 'إزالة' : 'Remove'}
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--awzan-border)]">
              <tr>
                <td className="py-3 px-4 text-xs text-[var(--awzan-ink-muted)]">
                  {locale === 'ar' ? 'السعر الاسترشادي' : 'Illustrative Price'}
                </td>
                {compareItems.map((item) => (
                  <td key={item.id} className="py-3 px-4 font-bold tabular-nums">
                    {formatCurrency(item.price, locale, currency)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 text-xs text-[var(--awzan-ink-muted)]">
                  {t.search.location}
                </td>
                {compareItems.map((item) => (
                  <td key={item.id} className="py-3 px-4">
                    {item.locationName[locale]}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 text-xs text-[var(--awzan-ink-muted)]">
                  {t.property.developer}
                </td>
                {compareItems.map((item) => (
                  <td key={item.id} className="py-3 px-4">
                    {item.developerName[locale]}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 text-xs text-[var(--awzan-ink-muted)]">
                  {t.search.bedrooms} / {t.property.bathrooms}
                </td>
                {compareItems.map((item) => (
                  <td key={item.id} className="py-3 px-4 tabular-nums">
                    {formatNumber(item.bedrooms, locale)} / {formatNumber(item.bathrooms, locale)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 text-xs text-[var(--awzan-ink-muted)]">
                  {t.property.area}
                </td>
                {compareItems.map((item) => (
                  <td key={item.id} className="py-3 px-4 tabular-nums">
                    {formatNumber(item.areaSqFt, locale)} {t.property.area}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 text-xs text-[var(--awzan-ink-muted)]">
                  {locale === 'ar' ? 'الحالة' : 'Status'}
                </td>
                {compareItems.map((item) => (
                  <td key={item.id} className="py-3 px-4 capitalize">
                    {item.completionStatus} · {item.furnishing}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        )}
      </ModalDialog>
    </>
  );
}
