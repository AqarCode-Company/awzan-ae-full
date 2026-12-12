import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Mail,
  MapPin,
  Maximize2,
  MessageCircle,
  Share2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArchitecturalImage } from '../components/common/ArchitecturalImage';
import { PageHeader } from '../components/common/PageHeader';
import { SeoHead } from '../components/common/SeoHead';
import { LeadCaptureForm } from '../components/forms/LeadCaptureForm';
import {
  EditorialReveal,
  HeroStaggerGroup,
  HeroStaggerItem,
  HOVER_SPRING,
  InteractiveSurfaceCard,
  LUXURY_SPRING,
  StaggerCard,
  StaggerGrid,
} from '../components/motion/MotionPrimitives';
import { CurrencySelector } from '../components/properties/CurrencySelector';
import { MortgageCalculator } from '../components/properties/MortgageCalculator';
import { PropertyCard } from '../components/properties/PropertyCard';
import { VirtualTourModal } from '../components/properties/VirtualTourModal';
import { ActionMenu, useToast } from '../components/ui';
import { usePlatform } from '../context/PlatformContext';
import { AMENITIES_DATA, VERIFIED_CONTACT } from '../data/awzanData';
import { formatCurrency, formatCurrencyAED, formatNumber } from '../i18n/translations';
import type { PropertyRecord } from '../types/awzan';

export function PropertyDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const {
    locale,
    currency,
    dir,
    t,
    isFavorite,
    toggleFavorite,
    isCompared,
    toggleCompare,
    setSavedDrawerOpen,
    setCompareDrawerOpen,
  } = usePlatform();
  const { toast } = useToast();

  const [property, setProperty] = useState<PropertyRecord | null>(null);
  const [similar, setSimilar] = useState<PropertyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const swipeStartX = useRef<number | null>(null);

  const BackArrow = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const stepSlide = (delta: 1 | -1) => {
    if (!property || property.images.length <= 1) return;
    setSlideDirection(delta);
    setActiveImageIdx(
      (prev) => (prev + delta + property.images.length) % property.images.length
    );
  };

  const jumpToSlide = (targetIdx: number) => {
    if (!property || targetIdx === activeImageIdx) return;
    setSlideDirection(targetIdx > activeImageIdx ? 1 : -1);
    setActiveImageIdx(targetIdx);
  };

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setActiveImageIdx(0);
    setSlideDirection(1);
    setTourOpen(false);
    setLightboxOpen(false);
    fetch(`/api/properties/${slug}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (!active) return;
        setProperty(data.property);
        setSimilar(data.similar || []);
      })
      .catch(() => {
        if (active) setProperty(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (!property) return;
      if (e.key === 'ArrowRight') {
        const delta = dir === 'rtl' ? -1 : 1;
        setSlideDirection(delta);
        setActiveImageIdx(
          (prev) => (prev + delta + property.images.length) % property.images.length
        );
      }
      if (e.key === 'ArrowLeft') {
        const delta = dir === 'rtl' ? 1 : -1;
        setSlideDirection(delta);
        setActiveImageIdx(
          (prev) => (prev + delta + property.images.length) % property.images.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, property, dir]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-16 space-y-6">
        <div className="h-12 w-1/2 rounded-md bg-[var(--awzan-surface-muted)] animate-pulse" />
        <div className="h-[420px] rounded-xl bg-[var(--awzan-surface-muted)] animate-pulse" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[var(--awzan-ink)]">
          {locale === 'ar' ? 'العقار غير موجود' : 'Property Not Found'}
        </h1>
        <Link
          to="/properties"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-xs font-semibold bg-[var(--awzan-accent-surface)] text-[var(--awzan-accent-ink)]"
        >
          <BackArrow className="w-4 h-4" />
          <span>{t.property.backToProperties}</span>
        </Link>
      </div>
    );
  }

  const saved = isFavorite(property.id);
  const compared = isCompared(property.id);
  const matchedAmenities = AMENITIES_DATA.filter((a) => property.amenities.includes(a.id));

  const whatsappUrl = `${VERIFIED_CONTACT.whatsappUrl}?text=${encodeURIComponent(
    locale === 'ar'
      ? `مرحباً أوزان للعقارات، أرغب في الاستفسار عن تفاصيل والتوافر الحالي لـ: ${property.title.ar}`
      : `Hello AWZAN Real Estate, I would like to request live availability details regarding: ${property.title.en}`
  )}`;

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success(t.property.copied, {
        description: property.title[locale],
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.warning(
        locale === 'ar' ? 'تعذر نسخ الرابط تلقائياً' : 'Clipboard access restricted'
      );
    }
  };

  return (
    <div className="pb-20 lg:pb-0">
      <SeoHead
        title={property.title[locale]}
        description={property.description[locale]}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'RealEstateListing',
          name: property.title[locale],
          description: property.description[locale],
          url: typeof window !== 'undefined' ? window.location.href : '',
          offers: {
            '@type': 'Offer',
            price: property.price,
            priceCurrency: property.currency,
          },
        }}
      />

      <PageHeader
        title={property.title[locale]}
        subtitle={`${property.isSample ? `${t.property.sampleMarker} · ` : ''}${property.locationName[locale]} · ${property.emirate[locale]}`}
        breadcrumbs={[
          { label: t.nav.properties, to: '/properties' },
          { label: property.locationName[locale], to: `/locations/${property.locationSlug}` },
        ]}
      />

      <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-10 space-y-12">
        {/* Modern Gallery Slider + Actions Row */}
        <HeroStaggerGroup staggerDelay={0.08} className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-stretch">
            <HeroStaggerItem className="lg:col-span-8 w-full min-w-0 relative group aspect-[16/10] rounded-xl overflow-hidden border border-[var(--awzan-border)] bg-[var(--awzan-surface-muted)]">
              <div
                onTouchStart={(e) => {
                  swipeStartX.current = e.touches[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                  if (swipeStartX.current === null) return;
                  const endX = e.changedTouches[0]?.clientX ?? swipeStartX.current;
                  const delta = endX - swipeStartX.current;
                  swipeStartX.current = null;
                  if (Math.abs(delta) < 36) return;
                  // Respect RTL/LTR swipe direction
                  const forward = dir === 'rtl' ? delta > 0 : delta < 0;
                  stepSlide(forward ? 1 : -1);
                }}
                className="w-full h-full"
              >
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label={
                    locale === 'ar' ? 'فتح معرض الصور بملء الشاشة' : 'Open fullscreen gallery'
                  }
                  className="block w-full h-full cursor-zoom-in focus:outline-none"
                >
                  <AnimatePresence mode="wait" custom={slideDirection}>
                    <motion.div
                      key={activeImageIdx}
                      custom={slideDirection}
                      initial={{
                        opacity: 0.35,
                        x: slideDirection * (dir === 'rtl' ? -24 : 24),
                        scale: 1.02,
                      }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{
                        opacity: 0.35,
                        x: slideDirection * (dir === 'rtl' ? 24 : -24),
                      }}
                      transition={LUXURY_SPRING}
                      className="w-full h-full"
                    >
                      <ArchitecturalImage
                        src={property.images[activeImageIdx]}
                        alt={property.title[locale]}
                        loading="eager"
                      />
                    </motion.div>
                  </AnimatePresence>
                </button>
              </div>

              {/* Subtle Bottom Scrim for Controls Legibility */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 sm:h-24 bg-gradient-to-t from-black/75 via-black/30 to-transparent"
              />

              {/* Interactive Prev / Next Slider Controls */}
              {property.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => stepSlide(-1)}
                    aria-label={locale === 'ar' ? 'الصورة السابقة' : 'Previous photo'}
                    className="absolute top-1/2 -translate-y-1/2 start-2.5 sm:start-3 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/55 text-white border border-white/20 backdrop-blur-md inline-flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 hover:bg-[#C5A939] hover:text-[#111215] hover:border-[#C5A939] transition-all"
                  >
                    {dir === 'rtl' ? (
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => stepSlide(1)}
                    aria-label={locale === 'ar' ? 'الصورة التالية' : 'Next photo'}
                    className="absolute top-1/2 -translate-y-1/2 end-2.5 sm:end-3 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/55 text-white border border-white/20 backdrop-blur-md inline-flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 hover:bg-[#C5A939] hover:text-[#111215] hover:border-[#C5A939] transition-all"
                  >
                    {dir === 'rtl' ? (
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </>
              )}

              {/* Bottom Slider Indicator Bars + Fullscreen & Tour Triggers */}
              <div className="absolute bottom-2.5 sm:bottom-4 inset-x-2.5 sm:inset-x-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-md border border-white/15 rounded-full px-2 py-1 sm:px-2.5 sm:py-1.5">
                  {property.images.map((_, idx) => {
                    const isCurrent = idx === activeImageIdx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => jumpToSlide(idx)}
                        aria-label={`${locale === 'ar' ? 'عرض الصورة' : 'View slide'} ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          isCurrent ? 'w-5 sm:w-6 bg-[#C5A939]' : 'w-1.5 sm:w-2 bg-white/45 hover:bg-white/80'
                        }`}
                      />
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2">
                  {property.featured && (
                    <button
                      type="button"
                      onClick={() => setTourOpen(true)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-md text-[11px] sm:text-xs font-semibold bg-[#C5A939] text-[#111215] border border-[#DFC663] hover:bg-[#D4B94C] shadow-lg transition-colors whitespace-nowrap"
                    >
                      <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{locale === 'ar' ? 'جولة ٣٦٠°' : '360° Tour'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-md text-[11px] sm:text-xs font-medium bg-black/60 text-white border border-white/20 hover:bg-black/80 hover:border-[#C5A939] backdrop-blur-md transition-colors whitespace-nowrap"
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-[#C5A939] shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">
                      {activeImageIdx + 1} / {property.images.length}
                    </span>
                  </button>
                </div>
              </div>
            </HeroStaggerItem>

            <HeroStaggerItem className="lg:col-span-4 w-full min-w-0 lg:relative">
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:absolute lg:inset-0 lg:flex lg:flex-col lg:gap-3">
                {property.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => jumpToSlide(idx)}
                    className={`relative w-full aspect-[16/10] lg:aspect-auto lg:flex-1 lg:min-h-0 rounded-lg overflow-hidden border transition-all ${
                      activeImageIdx === idx
                        ? 'border-[#C5A939] ring-1 ring-[#C5A939] opacity-100'
                        : 'border-[var(--awzan-border)] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ArchitecturalImage src={img} alt={`${property.title[locale]} ${idx + 1}`} />
                  </button>
                ))}
              </div>
            </HeroStaggerItem>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <Link
              to="/properties"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--awzan-ink-secondary)] hover:text-[var(--awzan-ink)]"
            >
              <BackArrow className="w-3.5 h-3.5" />
              <span>{t.property.backToProperties}</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              {property.featured && (
                <button
                  type="button"
                  onClick={() => setTourOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold border border-[#C5A939]/65 bg-[#C5A939]/14 text-[var(--awzan-gold-text)] hover:bg-[#C5A939] hover:text-[#111215] transition-colors h-[38px]"
                >
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{locale === 'ar' ? 'جولة افتراضية ٣٦٠°' : '360° Virtual Tour'}</span>
                </button>
              )}

              <CurrencySelector variant="dropdown" className="w-36 sm:w-40" />

              <button
                type="button"
                onClick={() => {
                  toggleFavorite(property.id);
                  if (saved) {
                    toast.info(locale === 'ar' ? 'تمت الإزالة من المحفوظات' : 'Removed from Saved');
                  } else {
                    toast.success(locale === 'ar' ? 'تم حفظ العقار' : 'Saved to Portfolio List', {
                      action: { label: t.preferences.saved, onClick: () => setSavedDrawerOpen(true) },
                    });
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium border bg-[var(--awzan-surface)] transition-colors h-[38px] ${
                  saved
                    ? 'border-[#C5A939] bg-[#C5A939]/12 text-[var(--awzan-gold-text)]'
                    : 'border-[var(--awzan-border)] text-[var(--awzan-ink)] hover:border-[#C5A939]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{saved ? t.property.saved : t.property.save}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  toggleCompare(property.id);
                  if (compared) {
                    toast.info(locale === 'ar' ? 'تمت الإزالة من المقارنة' : 'Removed from Compare');
                  } else {
                    toast.success(locale === 'ar' ? 'تمت الإضافة للمقارنة' : 'Added to Compare', {
                      action: { label: t.preferences.compare, onClick: () => setCompareDrawerOpen(true) },
                    });
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium border bg-[var(--awzan-surface)] transition-colors h-[38px] ${
                  compared
                    ? 'border-[#C5A939] bg-[#C5A939]/12 text-[var(--awzan-gold-text)]'
                    : 'border-[var(--awzan-border)] text-[var(--awzan-ink)] hover:border-[#C5A939]'
                }`}
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>{compared ? t.property.comparing : t.property.compare}</span>
              </button>

              <ActionMenu
                triggerLabel={copied ? t.property.copied : t.property.share}
                triggerIcon={
                  copied ? (
                    <Check className="w-3.5 h-3.5 text-[#C5A939]" />
                  ) : (
                    <Share2 className="w-3.5 h-3.5" />
                  )
                }
                items={[
                  {
                    id: 'copy',
                    label: locale === 'ar' ? 'نسخ رابط العقار' : 'Copy Listing Link',
                    icon: <Share2 className="w-3.5 h-3.5" />,
                    onClick: handleShare,
                  },
                  {
                    id: 'whatsapp',
                    label: locale === 'ar' ? 'استفسار عبر واتساب' : 'Send via WhatsApp',
                    icon: <MessageCircle className="w-3.5 h-3.5" />,
                    href: whatsappUrl,
                    external: true,
                  },
                  {
                    id: 'email',
                    label: locale === 'ar' ? 'مراسلة عبر البريد' : 'Email Advisor',
                    icon: <Mail className="w-3.5 h-3.5" />,
                    href: `mailto:${VERIFIED_CONTACT.email}?subject=${encodeURIComponent(property.title[locale])}`,
                  },
                ]}
              />
            </div>
          </div>
        </HeroStaggerGroup>

        {/* Main Content + Sticky Inquiry Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 space-y-10">
            <EditorialReveal>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)]">
                <div>
                  <div className="text-xs text-[var(--awzan-ink-muted)]">
                    {locale === 'ar' ? 'السعر الاسترشادي' : 'Illustrative Price'}
                  </div>
                  <div className="text-lg font-bold tabular-nums text-[var(--awzan-ink)] mt-1">
                    {formatCurrency(property.price, locale, currency)}
                    {property.pricePeriod && (
                      <span className="text-xs font-normal text-[var(--awzan-ink-muted)] ms-1">
                        {property.pricePeriod[locale]}
                      </span>
                    )}
                  </div>
                  {currency !== 'AED' && (
                    <div className="text-[11px] text-[var(--awzan-ink-muted)] tabular-nums mt-0.5">
                      {formatCurrencyAED(property.price, locale)}
                    </div>
                  )}
                </div>
                <div>
                  <div className="text-xs text-[var(--awzan-ink-muted)]">{t.search.bedrooms}</div>
                  <div className="text-lg font-semibold tabular-nums text-[var(--awzan-ink)] mt-1">
                    {formatNumber(property.bedrooms, locale)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[var(--awzan-ink-muted)]">{t.property.bathrooms}</div>
                  <div className="text-lg font-semibold tabular-nums text-[var(--awzan-ink)] mt-1">
                    {formatNumber(property.bathrooms, locale)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[var(--awzan-ink-muted)]">{t.property.area}</div>
                  <div className="text-lg font-semibold tabular-nums text-[var(--awzan-ink)] mt-1">
                    {formatNumber(property.areaSqFt, locale)}
                  </div>
                </div>
              </div>
            </EditorialReveal>

            <EditorialReveal className="space-y-3">
              <h2 className="text-xl font-semibold text-[var(--awzan-ink)]">
                {t.property.overview}
              </h2>
              <p className="text-sm sm:text-base text-[var(--awzan-ink-secondary)] leading-relaxed">
                {property.description[locale]}
              </p>
              <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs text-[var(--awzan-ink-muted)]">
                <span>
                  {locale === 'ar' ? 'الفئة:' : 'Type:'}{' '}
                  <strong className="text-[var(--awzan-ink)] capitalize">{property.propertyType}</strong>
                </span>
                <span>
                  {locale === 'ar' ? 'التأثيث:' : 'Furnishing:'}{' '}
                  <strong className="text-[var(--awzan-ink)] capitalize">{property.furnishing}</strong>
                </span>
                <span>
                  {locale === 'ar' ? 'الحالة:' : 'Completion:'}{' '}
                  <strong className="text-[var(--awzan-ink)] capitalize">{property.completionStatus}</strong>
                </span>
              </div>
            </EditorialReveal>

            <section className="space-y-4 pt-6 border-t border-[var(--awzan-border)]">
              <EditorialReveal>
                <h2 className="text-xl font-semibold text-[var(--awzan-ink)]">
                  {t.property.amenities}
                </h2>
              </EditorialReveal>
              <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                {matchedAmenities.map((am, idx) => {
                  const isOddLast =
                    matchedAmenities.length % 2 === 1 && idx === matchedAmenities.length - 1;
                  return (
                    <StaggerCard key={am.id} className={isOddLast ? 'sm:col-span-2' : ''}>
                      <InteractiveSurfaceCard className="h-full">
                        <div className="relative z-20 h-full p-4 rounded-lg border border-[var(--awzan-border)] bg-[var(--awzan-surface)] flex flex-col justify-between gap-1.5 transition-colors hover:border-[#C5A939]/55">
                          <h3 className="text-sm font-semibold text-[var(--awzan-ink)]">
                            {am.title[locale]}
                          </h3>
                          <p className="text-xs text-[var(--awzan-ink-secondary)] leading-relaxed">
                            {am.description[locale]}
                          </p>
                        </div>
                      </InteractiveSurfaceCard>
                    </StaggerCard>
                  );
                })}
              </StaggerGrid>
            </section>

            <EditorialReveal className="space-y-4 pt-6 border-t border-[var(--awzan-border)]">
              <h2 className="text-xl font-semibold text-[var(--awzan-ink)]">
                {t.property.floorPlan}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] p-6">
                <div className="md:col-span-6 h-full flex items-center justify-center p-4 rounded-lg bg-[var(--awzan-bg)] border border-[var(--awzan-border)]">
                  <svg
                    viewBox="0 0 320 200"
                    className="w-full max-w-[300px] text-[var(--awzan-ink)]"
                    role="img"
                    aria-label="Illustrative architectural floor plan layout"
                  >
                    <rect x="16" y="16" width="288" height="168" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    <line x1="140" y1="16" x2="140" y2="184" stroke="currentColor" strokeWidth="1" strokeDasharray="4 3" />
                    <line x1="16" y1="108" x2="140" y2="108" stroke="currentColor" strokeWidth="1" />
                    <line x1="140" y1="88" x2="304" y2="88" stroke="currentColor" strokeWidth="1" />
                    <rect x="210" y="18" width="90" height="24" fill="none" stroke="#C5A939" strokeWidth="1.2" />
                    <text x="28" y="64" fill="currentColor" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                      LIVING & DINING
                    </text>
                    <text x="28" y="148" fill="currentColor" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                      BEDROOM SUITES
                    </text>
                    <text x="155" y="138" fill="currentColor" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                      {property.areaSqFt} SQ.FT.
                    </text>
                    <text x="216" y="34" fill="#C5A939" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                      TERRACE
                    </text>
                  </svg>
                </div>

                <div className="md:col-span-6 space-y-3 text-sm">
                  <div className="flex justify-between py-2 border-b border-[var(--awzan-border)]">
                    <span className="text-[var(--awzan-ink-muted)]">
                      {locale === 'ar' ? 'عدد الطوابق' : 'Levels'}
                    </span>
                    <span className="font-semibold tabular-nums">{property.floorPlanSpecs.levels}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[var(--awzan-border)]">
                    <span className="text-[var(--awzan-ink-muted)]">
                      {locale === 'ar' ? 'ارتفاع السقف' : 'Ceiling Height'}
                    </span>
                    <span className="font-semibold tabular-nums">{property.floorPlanSpecs.ceilingHeightMeters} m</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[var(--awzan-border)]">
                    <span className="text-[var(--awzan-ink-muted)]">
                      {locale === 'ar' ? 'مساحة الشرفة / التراس' : 'Balcony / Terrace'}
                    </span>
                    <span className="font-semibold tabular-nums">{property.floorPlanSpecs.balconySqFt} Sq.Ft.</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[var(--awzan-border)]">
                    <span className="text-[var(--awzan-ink-muted)]">
                      {locale === 'ar' ? 'مواقف السيارات' : 'Parking Bays'}
                    </span>
                    <span className="font-semibold tabular-nums">{property.floorPlanSpecs.parkingSpaces}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-[var(--awzan-ink-muted)]">
                      {locale === 'ar' ? 'الاتجاه والإطلالة' : 'Orientation'}
                    </span>
                    <span className="font-semibold">{property.floorPlanSpecs.orientation[locale]}</span>
                  </div>
                </div>
              </div>
            </EditorialReveal>

            <EditorialReveal>
              <MortgageCalculator
                key={property.id}
                propertyPrice={property.price}
                transactionType={property.transactionType}
                propertyTitle={property.title[locale]}
                areaSqFt={property.areaSqFt}
              />
            </EditorialReveal>

            <EditorialReveal className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch pt-6 border-t border-[var(--awzan-border)]">
              <InteractiveSurfaceCard className="h-full">
                <div className="relative z-20 h-full p-6 rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] flex flex-col justify-between gap-4 transition-colors hover:border-[#C5A939]/55">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs text-[var(--awzan-gold-text)] font-medium">
                      <MapPin className="w-4 h-4 shrink-0" />
                      <span>{t.property.locationContext}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-[var(--awzan-ink)]">
                      {property.locationName[locale]}
                    </h3>
                    <p className="text-xs text-[var(--awzan-ink-secondary)] leading-relaxed">
                      {property.coordinates.districtLabel[locale]}
                    </p>
                    <p className="font-mono-data text-xs text-[var(--awzan-ink-muted)] tabular-nums">
                      <span dir="ltr" className="inline-block">
                        {property.coordinates.lat.toFixed(4)}° N, {property.coordinates.lng.toFixed(4)}° E
                      </span>
                    </p>
                  </div>
                  <div>
                    <Link
                      to={`/locations/${property.locationSlug}`}
                      className="inline-block text-xs font-semibold text-[var(--awzan-gold-text)] hover:underline"
                    >
                      {t.sections.exploreLocation}
                    </Link>
                  </div>
                </div>
              </InteractiveSurfaceCard>

              <InteractiveSurfaceCard className="h-full">
                <div className="relative z-20 h-full p-6 rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] flex flex-col justify-between gap-4 transition-colors hover:border-[#C5A939]/55">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs text-[var(--awzan-gold-text)] font-medium">
                      <Compass className="w-4 h-4 shrink-0" />
                      <span>{t.property.developer}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-[var(--awzan-ink)]">
                      {property.developerName[locale]}
                    </h3>
                    <p className="text-xs text-[var(--awzan-ink-secondary)] leading-relaxed">
                      {locale === 'ar'
                        ? 'ملف المطور ضمن المحفظة الموثقة لشركة أوزان للعقارات.'
                        : 'Featured UAE developer profile within AWZAN’s verified portfolio coverage.'}
                    </p>
                  </div>
                  <div>
                    <Link
                      to={`/developers/${property.developerSlug}`}
                      className="inline-block text-xs font-semibold text-[var(--awzan-gold-text)] hover:underline"
                    >
                      {t.sections.exploreDeveloper}
                    </Link>
                  </div>
                </div>
              </InteractiveSurfaceCard>
            </EditorialReveal>
          </div>

          <aside id="property-inquiry" className="lg:col-span-4 lg:sticky lg:top-24 rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] p-6 space-y-5">
            <div className="space-y-1.5">
              <h2 className="text-lg font-semibold text-[var(--awzan-ink)]">
                {t.property.inquiryTitle}
              </h2>
              <p className="text-xs text-[var(--awzan-ink-secondary)] leading-relaxed">
                {t.property.inquirySubtitle}
              </p>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md text-xs font-semibold bg-[#C5A939] text-[#111215] hover:bg-[#D4B94C] transition-colors min-h-[44px]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t.footer.whatsappCta}</span>
            </a>

            <div className="pt-4 border-t border-[var(--awzan-border)]">
              <LeadCaptureForm
                defaultLocation={property.locationSlug}
                defaultService={property.completionStatus === 'off-plan' ? 'off-plan-properties' : 'buying-and-selling'}
                propertySlug={property.slug}
                compact
              />
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="pt-10 border-t border-[var(--awzan-border)] space-y-6">
            <EditorialReveal>
              <h2 className="text-2xl font-bold text-[var(--awzan-ink)]">{t.property.similar}</h2>
            </EditorialReveal>
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {similar.map((item, idx) => {
                const isTabletOddLast = similar.length % 2 === 1 && idx === similar.length - 1;
                return (
                  <StaggerCard
                    key={item.id}
                    className={isTabletOddLast ? 'md:col-span-2 lg:col-span-1' : ''}
                  >
                    <PropertyCard property={item} />
                  </StaggerCard>
                );
              })}
            </StaggerGrid>
          </section>
        )}
      </div>

      {/* Mobile Fixed Action Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 px-4 border-t border-[var(--awzan-border)] bg-[var(--awzan-surface)]/95 backdrop-blur-md flex items-center justify-between gap-3">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 inline-flex items-center justify-center gap-2 h-10 rounded-md text-xs font-semibold bg-[#C5A939] text-[#111215]"
        >
          <MessageCircle className="w-4 h-4" />
          <span>{t.property.whatsapp}</span>
        </a>
        <a
          href="#property-inquiry"
          className="flex-1 inline-flex items-center justify-center h-10 rounded-md text-xs font-semibold bg-[var(--awzan-accent-surface)] text-[var(--awzan-accent-ink)]"
        >
          {t.property.inquiryTitle}
        </a>
      </div>

      {/* Spring-Animated Lightbox Gallery Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            key="property-lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex flex-col items-center justify-between p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={locale === 'ar' ? 'معرض صور العقار' : 'Property image gallery lightbox'}
          >
            {/* Spring Top Bar */}
            <motion.div
              initial={{ opacity: 0, y: -18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={LUXURY_SPRING}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-6xl flex items-center justify-between gap-4 text-white"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{property.title[locale]}</p>
                <p className="text-xs text-white/65 tabular-nums">
                  {activeImageIdx + 1} / {property.images.length} · {property.locationName[locale]}
                </p>
              </div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.06, rotate: 90 }}
                whileTap={{ scale: 0.94 }}
                transition={HOVER_SPRING}
                onClick={() => setLightboxOpen(false)}
                className="w-11 h-11 rounded-full bg-white/10 border border-white/15 text-white flex items-center justify-center hover:bg-[#C5A939] hover:text-[#111215] hover:border-[#C5A939] transition-colors shrink-0"
                aria-label={t.nav.close}
              >
                <X className="w-5 h-5" />
              </motion.button>
            </motion.div>

            {/* Spring Entrance/Exit Stage with Directional Slide Carousel */}
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 24 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.91, opacity: 0, y: 18 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28, mass: 0.85 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-6xl w-full flex-1 min-h-0 my-3 sm:my-4 flex items-center justify-center"
            >
              <div className="relative w-full h-full rounded-xl overflow-hidden border border-white/15 bg-[#0E0F12] shadow-2xl">
                <AnimatePresence mode="popLayout" custom={slideDirection}>
                  <motion.div
                    key={activeImageIdx}
                    custom={slideDirection}
                    initial={{
                      opacity: 0,
                      x: slideDirection * (dir === 'rtl' ? -64 : 64),
                      scale: 0.96,
                    }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{
                      opacity: 0,
                      x: slideDirection * (dir === 'rtl' ? 64 : -64),
                      scale: 0.96,
                    }}
                    transition={LUXURY_SPRING}
                    className="w-full h-full"
                  >
                    <ArchitecturalImage
                      src={property.images[activeImageIdx]}
                      alt={`${property.title[locale]} ${activeImageIdx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                </AnimatePresence>

                {property.images.length > 1 && (
                  <>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.92 }}
                      transition={HOVER_SPRING}
                      onClick={() => stepSlide(-1)}
                      className="absolute top-1/2 -translate-y-1/2 start-3 sm:start-5 w-11 h-11 rounded-full bg-black/65 border border-white/20 text-white backdrop-blur-md flex items-center justify-center hover:bg-[#C5A939] hover:text-[#111215] hover:border-[#C5A939] transition-colors"
                      aria-label={locale === 'ar' ? 'الصورة السابقة' : 'Previous image'}
                    >
                      {dir === 'rtl' ? (
                        <ChevronRight className="w-5 h-5" />
                      ) : (
                        <ChevronLeft className="w-5 h-5" />
                      )}
                    </motion.button>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.92 }}
                      transition={HOVER_SPRING}
                      onClick={() => stepSlide(1)}
                      className="absolute top-1/2 -translate-y-1/2 end-3 sm:end-5 w-11 h-11 rounded-full bg-black/65 border border-white/20 text-white backdrop-blur-md flex items-center justify-center hover:bg-[#C5A939] hover:text-[#111215] hover:border-[#C5A939] transition-colors"
                      aria-label={locale === 'ar' ? 'الصورة التالية' : 'Next image'}
                    >
                      {dir === 'rtl' ? (
                        <ChevronLeft className="w-5 h-5" />
                      ) : (
                        <ChevronRight className="w-5 h-5" />
                      )}
                    </motion.button>
                  </>
                )}
              </div>
            </motion.div>

            {/* Spring Thumbnail Dock */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={LUXURY_SPRING}
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-2.5 overflow-x-auto max-w-full py-1 px-2"
            >
              {property.images.map((img, idx) => {
                const isActive = idx === activeImageIdx;
                return (
                  <motion.button
                    key={idx}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    transition={HOVER_SPRING}
                    onClick={() => jumpToSlide(idx)}
                    aria-label={`${locale === 'ar' ? 'عرض الصورة' : 'View image'} ${idx + 1}`}
                    className={`relative w-20 sm:w-24 aspect-[16/10] rounded-lg overflow-hidden shrink-0 border transition-opacity ${
                      isActive
                        ? 'border-[#C5A939] opacity-100'
                        : 'border-white/20 opacity-55 hover:opacity-90'
                    }`}
                  >
                    <ArchitecturalImage
                      src={img}
                      alt={`${property.title[locale]} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    {isActive && (
                      <motion.span
                        layoutId="lightbox-active-frame"
                        transition={LUXURY_SPRING}
                        className="absolute inset-0 ring-2 ring-inset ring-[#C5A939] rounded-lg pointer-events-none"
                      />
                    )}
                  </motion.button>
                );
              })}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* 360-Degree Virtual Tour Modal Viewer (Featured Listings) */}
      {property.featured && (
        <VirtualTourModal
          open={tourOpen}
          onClose={() => setTourOpen(false)}
          property={property}
        />
      )}
    </div>
  );
}
