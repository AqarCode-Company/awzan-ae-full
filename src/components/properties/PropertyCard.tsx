import { ArrowLeftRight, Bookmark, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePlatform } from '../../context/PlatformContext';
import { VERIFIED_CONTACT } from '../../data/awzanData';
import { formatCurrency, formatNumber } from '../../i18n/translations';
import type { PropertyRecord } from '../../types/awzan';
import { ArchitecturalImage } from '../common/ArchitecturalImage';
import { InteractiveSurfaceCard, SpringHoverMedia } from '../motion/MotionPrimitives';
import { useToast } from '../ui';

interface PropertyCardProps {
  property: PropertyRecord;
  view?: 'grid' | 'list';
}

export function PropertyCard({ property, view = 'grid' }: PropertyCardProps) {
  const {
    locale,
    currency,
    t,
    isFavorite,
    toggleFavorite,
    isCompared,
    toggleCompare,
    setSavedDrawerOpen,
    setCompareDrawerOpen,
  } = usePlatform();
  const { toast } = useToast();

  const saved = isFavorite(property.id);
  const compared = isCompared(property.id);

  const handleToggleFavorite = () => {
    toggleFavorite(property.id);
    if (saved) {
      toast.info(locale === 'ar' ? 'تمت الإزالة من المحفوظات' : 'Removed from Saved', {
        description: property.title[locale],
      });
    } else {
      toast.success(locale === 'ar' ? 'تم حفظ العقار في المفضلة' : 'Saved to Portfolio List', {
        description: property.title[locale],
        action: {
          label: t.preferences.saved,
          onClick: () => setSavedDrawerOpen(true),
        },
      });
    }
  };

  const handleToggleCompare = () => {
    toggleCompare(property.id);
    if (compared) {
      toast.info(locale === 'ar' ? 'تمت الإزالة من المقارنة' : 'Removed from Compare', {
        description: property.title[locale],
      });
    } else {
      toast.success(locale === 'ar' ? 'تمت الإضافة للمقارنة' : 'Added to Compare', {
        description: property.title[locale],
        action: {
          label: t.preferences.compare,
          onClick: () => setCompareDrawerOpen(true),
        },
      });
    }
  };

  const transactionLabel =
    property.transactionType === 'rent'
      ? t.search.rent
      : property.completionStatus === 'off-plan'
        ? t.search.offPlan
        : t.search.buy;

  const whatsappText = encodeURIComponent(
    locale === 'ar'
      ? `مرحباً أوزان للعقارات، أرغب في الاستفسار عن: ${property.title.ar}`
      : `Hello AWZAN Real Estate, I would like to inquire about live availability similar to: ${property.title.en}`
  );
  const whatsappHref = `${VERIFIED_CONTACT.whatsappUrl}?text=${whatsappText}`;

  const isList = view === 'list';

  return (
    <InteractiveSurfaceCard className="h-full">
      <article
        className={`h-full group rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] overflow-hidden transition-colors duration-200 hover:border-[#C5A939]/55 ${
          isList ? 'grid grid-cols-1 md:grid-cols-12' : 'flex flex-col'
        }`}
      >
        <Link
          to={`/properties/${property.slug}`}
          className={`relative block overflow-hidden bg-[var(--awzan-surface-muted)] ${
            isList ? 'md:col-span-5 aspect-[4/3] md:aspect-auto md:min-h-[260px]' : 'aspect-[4/3]'
          }`}
        >
          <SpringHoverMedia>
            <ArchitecturalImage
              src={property.images[0]}
              alt={property.title[locale]}
              fallbackLabel={property.locationName[locale]}
              className="w-full h-full object-cover"
            />
          </SpringHoverMedia>
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 via-black/25 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute bottom-3 inset-x-4 flex items-center justify-between text-xs text-white/95 font-medium">
            <span>
              {property.isSample ? `${t.property.sampleMarker} · ` : ''}
              {transactionLabel}
            </span>
            <span className="tabular-nums">
              1 / {property.images.length}
            </span>
          </div>
        </Link>

        <div className={`relative z-20 p-5 sm:p-6 flex flex-col justify-between gap-5 ${isList ? 'md:col-span-7' : 'flex-1'}`}>
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--awzan-ink-muted)]">
              <span>{property.locationName[locale]}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{property.propertyType}</span>
              <span aria-hidden="true">·</span>
              <span>{property.developerName[locale]}</span>
            </div>

            <Link
              to={`/properties/${property.slug}`}
              className="block focus-visible:outline-2 focus-visible:outline-[var(--awzan-gold)]"
            >
              <h3 className="text-lg font-semibold leading-snug text-[var(--awzan-ink)] group-hover:text-[var(--awzan-gold-text)] transition-colors">
                {property.title[locale]}
              </h3>
            </Link>

            <p className="text-sm text-[var(--awzan-ink-secondary)] line-clamp-2 leading-relaxed">
              {property.subtitle[locale]}
            </p>
          </div>

          <div className="space-y-4 pt-4 border-t border-[var(--awzan-border)]">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="text-xl font-bold tabular-nums text-[var(--awzan-ink)]">
                {formatCurrency(property.price, locale, currency)}
                {property.pricePeriod && (
                  <span className="text-xs font-normal text-[var(--awzan-ink-muted)] ms-1">
                    {property.pricePeriod[locale]}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 text-xs text-[var(--awzan-ink-secondary)] tabular-nums">
                <span>
                  {formatNumber(property.bedrooms, locale)} {t.property.bedrooms}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {formatNumber(property.bathrooms, locale)} {t.property.bathrooms}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {formatNumber(property.areaSqFt, locale)} {t.property.area}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleFavorite}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border transition-colors min-h-[38px] whitespace-nowrap shrink-0 ${
                    saved
                      ? 'border-[#C5A939] bg-[#C5A939]/12 text-[var(--awzan-gold-text)]'
                      : 'border-[var(--awzan-border)] text-[var(--awzan-ink-secondary)] hover:text-[var(--awzan-ink)]'
                  }`}
                  aria-pressed={saved}
                >
                  <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{saved ? t.property.saved : t.property.save}</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleCompare}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border transition-colors min-h-[38px] whitespace-nowrap shrink-0 ${
                    compared
                      ? 'border-[#C5A939] bg-[#C5A939]/12 text-[var(--awzan-gold-text)]'
                      : 'border-[var(--awzan-border)] text-[var(--awzan-ink-secondary)] hover:text-[var(--awzan-ink)]'
                  }`}
                  aria-pressed={compared}
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{compared ? t.property.comparing : t.property.compare}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border border-[var(--awzan-border)] text-[var(--awzan-ink)] hover:border-[#C5A939] transition-colors min-h-[38px] whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#C5A939]" aria-hidden="true" />
                  <span>{t.property.whatsapp}</span>
                </a>

                <Link
                  to={`/properties/${property.slug}`}
                  className="inline-flex items-center justify-center px-4 py-2 rounded-md text-xs font-semibold bg-[var(--awzan-accent-surface)] text-[var(--awzan-accent-ink)] hover:opacity-90 transition-opacity min-h-[38px] whitespace-nowrap shrink-0"
                >
                  {t.property.details}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </article>
    </InteractiveSurfaceCard>
  );
}
