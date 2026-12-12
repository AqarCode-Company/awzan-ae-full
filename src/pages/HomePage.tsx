import {
  ArrowLeft,
  ArrowRight,
  Baby,
  Building2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Dumbbell,
  HeartPulse,
  KeyRound,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Trees,
  Utensils,
  Waves,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArchitecturalImage } from '../components/common/ArchitecturalImage';
import { SeoHead } from '../components/common/SeoHead';
import { LeadCaptureForm } from '../components/forms/LeadCaptureForm';
import {
  EditorialMaskText,
  EditorialReveal,
  HeroStaggerGroup,
  HeroStaggerItem,
  InteractiveSurfaceCard,
  LUXURY_SPRING,
  ParallaxBackdrop,
  ParallaxMediaFrame,
  SpringHoverMedia,
  StaggerCard,
  StaggerGrid,
} from '../components/motion/MotionPrimitives';
import { CurrencySelector } from '../components/properties/CurrencySelector';
import { DiscoverySearchBar } from '../components/properties/DiscoverySearchBar';
import { PropertyCard } from '../components/properties/PropertyCard';
import { usePlatform } from '../context/PlatformContext';
import {
  AMENITIES_DATA,
  DEVELOPERS_DATA,
  LOCATIONS_DATA,
  SAMPLE_PROPERTIES_DATA,
  SERVICES_DATA,
  VERIFIED_CONTACT,
} from '../data/awzanData';
import type { PropertyRecord } from '../types/awzan';

export function HomePage() {
  const { locale, dir, t } = usePlatform();
  const carouselRef = useRef<HTMLDivElement>(null);
  const [featuredProperties, setFeaturedProperties] = useState<PropertyRecord[]>(
    SAMPLE_PROPERTIES_DATA.slice(0, 3)
  );

  const DirectionalArrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

  useEffect(() => {
    let active = true;
    fetch('/api/properties?limit=3')
      .then((r) => r.json())
      .then((data) => {
        if (active && Array.isArray(data.items) && data.items.length > 0) {
          setFeaturedProperties(data.items);
        }
      })
      .catch(() => {
        // Fallback already initialized with verified sample records
      });
    return () => {
      active = false;
    };
  }, []);

  const scrollCarousel = (direction: 'prev' | 'next') => {
    if (!carouselRef.current) return;
    const step = 360;
    const multiplier = dir === 'rtl' ? -1 : 1;
    const delta = (direction === 'next' ? step : -step) * multiplier;
    carouselRef.current.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const renderServiceIcon = (name: string) => {
    switch (name) {
      case 'compass':
        return <Compass className="w-5 h-5 text-[#C5A939]" aria-hidden="true" />;
      case 'key':
        return <KeyRound className="w-5 h-5 text-[#C5A939]" aria-hidden="true" />;
      case 'landmark':
        return <Landmark className="w-5 h-5 text-[#C5A939]" aria-hidden="true" />;
      default:
        return <Building2 className="w-5 h-5 text-[#C5A939]" aria-hidden="true" />;
    }
  };

  const renderAmenityIcon = (name: string) => {
    const cls = 'w-5 h-5 text-[#C5A939] shrink-0';
    switch (name) {
      case 'shield':
        return <ShieldCheck className={cls} aria-hidden="true" />;
      case 'dumbbell':
        return <Dumbbell className={cls} aria-hidden="true" />;
      case 'trees':
        return <Trees className={cls} aria-hidden="true" />;
      case 'waves':
        return <Waves className={cls} aria-hidden="true" />;
      case 'heart':
        return <HeartPulse className={cls} aria-hidden="true" />;
      case 'baby':
        return <Baby className={cls} aria-hidden="true" />;
      default:
        return <Utensils className={cls} aria-hidden="true" />;
    }
  };

  return (
    <div>
      <SeoHead
        title={locale === 'ar' ? 'الرئيسية — استشارات عقارية في الإمارات' : 'UAE Luxury Real Estate Consultancy'}
        description={
          locale === 'ar'
            ? 'أوزان للعقارات — خبرة تمتد لأكثر من عشر سنوات في بيع وشراء العقارات وإدارة الأملاك والمشاريع قيد الإنشاء في أبوظبي ودبي.'
            : 'AWZAN Real Estate offers trusted UAE residential sales, off-plan advisory, property management, and mortgage guidance across Abu Dhabi and Dubai.'
        }
      />

      {/* SECTION 1 — CINEMATIC HERO WITH PARALLAX & MASKED TEXT REVEAL */}
      <section className="relative min-h-[520px] sm:min-h-[620px] flex items-end overflow-hidden bg-[#111215]">
        <ParallaxBackdrop>
          <ArchitecturalImage
            src="/src/assets/images/awzan_hero_uae_skyline_1797050812901.jpg"
            alt={
              locale === 'ar'
                ? 'واجهة سكنية فاخرة على الخليج العربي في الإمارات'
                : 'Luxury waterfront residences overlooking the Arabian Gulf in the UAE'
            }
            loading="eager"
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/25"
            aria-hidden="true"
          />
        </ParallaxBackdrop>

        <HeroStaggerGroup
          staggerDelay={0.085}
          delayChildren={0.05}
          className="relative z-10 w-full mx-auto max-w-[1280px] px-4 sm:px-8 pt-14 pb-16 sm:pb-24 space-y-8"
        >
          <div className="max-w-3xl space-y-5">
            <HeroStaggerItem yOffset={16}>
              <p className="text-xs font-medium text-[#E5CF7B] tracking-wide">
                {t.hero.experienceMarker}
              </p>
            </HeroStaggerItem>

            <HeroStaggerItem yOffset={28}>
              <h1
                className="font-bold text-white tracking-tight leading-[1.12]"
                style={{ fontSize: 'clamp(2rem, 4.2vw, 3.75rem)' }}
              >
                {t.hero.headline}
              </h1>
            </HeroStaggerItem>

            <HeroStaggerItem yOffset={20}>
              <p className="text-sm sm:text-lg text-white/85 max-w-2xl leading-relaxed">
                {t.hero.supporting}
              </p>
            </HeroStaggerItem>

            <HeroStaggerItem yOffset={18}>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/properties"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md text-sm font-semibold bg-[#C5A939] text-[#111215] hover:bg-[#D4B94C] transition-colors min-h-[44px]"
                >
                  <span>{t.hero.exploreCta}</span>
                  <DirectionalArrow className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-md text-sm font-semibold bg-white/12 text-white border border-white/25 hover:bg-white/20 backdrop-blur-sm transition-colors min-h-[44px]"
                >
                  {t.hero.contactCta}
                </Link>
              </div>
            </HeroStaggerItem>
          </div>
        </HeroStaggerGroup>
      </section>

      {/* SECTION 2 — PROPERTY DISCOVERY SEARCH */}
      <motion.section
        initial={{ opacity: 0, y: 26, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ ...LUXURY_SPRING, delay: 0.34 }}
        className="relative z-20 mx-auto max-w-[1280px] px-4 sm:px-8 -mt-8 sm:-mt-12"
      >
        <DiscoverySearchBar />
      </motion.section>

      {/* SECTION 3 — OUR SERVICES */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-8 py-14 sm:py-24 space-y-10">
        <EditorialReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2.5">
              <EditorialMaskText>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--awzan-ink)]">
                  {t.sections.servicesTitle}
                </h2>
              </EditorialMaskText>
              <p className="text-sm sm:text-base text-[var(--awzan-ink-secondary)] leading-relaxed">
                {t.sections.servicesSubtitle}
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--awzan-gold-text)] hover:underline whitespace-nowrap shrink-0"
            >
              <span>{t.nav.services}</span>
              <DirectionalArrow className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </EditorialReveal>

        <StaggerGrid className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {SERVICES_DATA.map((service, idx) => {
            const spanClass =
              idx === 0 || idx === 3 ? 'lg:col-span-7' : 'lg:col-span-5';
            return (
              <StaggerCard key={service.id} className={spanClass}>
                <InteractiveSurfaceCard className="h-full">
                  <article className="h-full group rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] overflow-hidden grid grid-cols-1 sm:grid-cols-12 transition-colors hover:border-[#C5A939]/55">
                    <div className="sm:col-span-5 relative min-h-[200px] sm:h-full overflow-hidden bg-[var(--awzan-surface-muted)]">
                      <SpringHoverMedia>
                        <ArchitecturalImage
                          src={service.image}
                          alt={service.title[locale]}
                          className="w-full h-full object-cover"
                        />
                      </SpringHoverMedia>
                    </div>
                    <div className="relative z-20 sm:col-span-7 p-6 flex flex-col justify-between gap-5">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-mono-data text-xs font-medium text-[var(--awzan-gold-text)]">
                            {service.number}.
                          </span>
                          {renderServiceIcon(service.iconName)}
                        </div>
                        <h3 className="text-lg font-semibold text-[var(--awzan-ink)] group-hover:text-[var(--awzan-gold-text)] transition-colors">
                          {service.title[locale]}
                        </h3>
                        <p className="text-sm text-[var(--awzan-ink-secondary)] leading-relaxed">
                          {service.shortDescription[locale]}
                        </p>
                      </div>
                      <div>
                        <Link
                          to={`/services/${service.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--awzan-ink)] hover:text-[var(--awzan-gold-text)] transition-colors"
                        >
                          <span>{t.sections.learnMore}</span>
                          <DirectionalArrow className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                </InteractiveSurfaceCard>
              </StaggerCard>
            );
          })}
        </StaggerGrid>
      </section>

      {/* SECTION 4 — WHY AWZAN (Editorial Split + Scroll Parallax Image) */}
      <section className="border-y border-[var(--awzan-border)] bg-[var(--awzan-surface)]">
        <EditorialReveal className="mx-auto max-w-[1280px] px-4 sm:px-8 py-14 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <ParallaxMediaFrame className="lg:col-span-5 min-h-[280px] sm:min-h-[360px] rounded-xl border border-[var(--awzan-border)]">
              <ArchitecturalImage
                src="/src/assets/images/awzan_penthouse_downtown_1797050813906.jpg"
                alt={locale === 'ar' ? 'تصميم داخلي فاخر في دبي' : 'Luxury residential interior in Dubai'}
                className="w-full h-full object-cover"
              />
            </ParallaxMediaFrame>

            <div className="lg:col-span-7 flex flex-col justify-between gap-8">
              <div className="space-y-3">
                <EditorialMaskText>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--awzan-ink)]">
                    {t.sections.whyAwzanTitle}
                  </h2>
                </EditorialMaskText>
                <p className="text-sm sm:text-base text-[var(--awzan-ink-secondary)] leading-relaxed max-w-2xl">
                  {t.sections.whyAwzanSubtitle}
                </p>
              </div>

              <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {t.whyItems.map((item) => (
                  <StaggerCard key={item.num}>
                    <div className="pt-4 border-t border-[var(--awzan-border)] space-y-2">
                      <span className="font-mono-data text-xs font-medium text-[var(--awzan-gold-text)]">
                        {item.num}
                      </span>
                      <h3 className="text-base font-semibold text-[var(--awzan-ink)]">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[var(--awzan-ink-secondary)] leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </StaggerCard>
                ))}
              </StaggerGrid>
            </div>
          </div>
        </EditorialReveal>
      </section>

      {/* SECTION 5 — POPULAR LOCATIONS CAROUSEL */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-8 py-14 sm:py-24 space-y-8">
        <EditorialReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <EditorialMaskText>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--awzan-ink)]">
                  {t.sections.locationsTitle}
                </h2>
              </EditorialMaskText>
              <p className="text-sm sm:text-base text-[var(--awzan-ink-secondary)] leading-relaxed">
                {t.sections.locationsSubtitle}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => scrollCarousel('prev')}
                className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-[var(--awzan-border)] bg-[var(--awzan-surface)] text-[var(--awzan-ink)] hover:border-[#C5A939] transition-colors"
                aria-label="Previous location"
              >
                {dir === 'rtl' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel('next')}
                className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-[var(--awzan-border)] bg-[var(--awzan-surface)] text-[var(--awzan-ink)] hover:border-[#C5A939] transition-colors"
                aria-label="Next location"
              >
                {dir === 'rtl' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </EditorialReveal>

        <div
          ref={carouselRef}
          className="awzan-carousel-scroll pb-4 overflow-x-auto snap-x snap-mandatory scroll-smooth"
        >
          <StaggerGrid staggerDelay={0.07} className="flex gap-5">
            {LOCATIONS_DATA.map((loc) => (
              <StaggerCard
                key={loc.id}
                className="snap-start shrink-0 w-[85%] sm:w-[340px] lg:w-[360px]"
              >
                <InteractiveSurfaceCard className="h-full">
                  <article className="h-full group rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] overflow-hidden flex flex-col transition-colors hover:border-[#C5A939]/55">
                    <Link to={`/locations/${loc.slug}`} className="aspect-[4/3] overflow-hidden bg-[var(--awzan-surface-muted)]">
                      <SpringHoverMedia>
                        <ArchitecturalImage
                          src={loc.image}
                          alt={loc.name[locale]}
                          className="w-full h-full object-cover"
                        />
                      </SpringHoverMedia>
                    </Link>
                    <div className="relative z-20 p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="text-xs text-[var(--awzan-ink-muted)]">
                          {loc.emirate[locale]}
                        </div>
                        <h3 className="text-lg font-semibold text-[var(--awzan-ink)] group-hover:text-[var(--awzan-gold-text)] transition-colors">
                          {loc.name[locale]}
                        </h3>
                        <p className="text-sm text-[var(--awzan-ink-secondary)] leading-relaxed">
                          {loc.summary[locale]}
                        </p>
                      </div>
                      <Link
                        to={`/locations/${loc.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--awzan-gold-text)] hover:underline"
                      >
                        <span>{t.sections.exploreLocation}</span>
                        <DirectionalArrow className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                </InteractiveSurfaceCard>
              </StaggerCard>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* SECTION 6 — FEATURED PROPERTIES */}
      <section className="border-t border-[var(--awzan-border)] bg-[var(--awzan-surface-muted)]/45">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-14 sm:py-24 space-y-10">
          <EditorialReveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <EditorialMaskText>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--awzan-ink)]">
                    {t.sections.featuredTitle}
                  </h2>
                </EditorialMaskText>
                <p className="text-sm sm:text-base text-[var(--awzan-ink-secondary)] leading-relaxed">
                  {t.sections.featuredSubtitle}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <CurrencySelector variant="dropdown" />
                <Link
                  to="/properties"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-xs font-semibold bg-[var(--awzan-accent-surface)] text-[var(--awzan-accent-ink)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 min-h-[40px]"
                >
                  <span>{t.sections.viewAllProperties}</span>
                  <DirectionalArrow className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </EditorialReveal>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProperties.map((property) => (
              <StaggerCard key={property.id}>
                <PropertyCard property={property} />
              </StaggerCard>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* SECTION 7 — DEVELOPERS & PARTNERS */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-8 py-14 sm:py-24 space-y-10">
        <EditorialReveal>
          <div className="max-w-2xl space-y-2">
            <EditorialMaskText>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--awzan-ink)]">
                {t.sections.developersTitle}
              </h2>
            </EditorialMaskText>
            <p className="text-sm sm:text-base text-[var(--awzan-ink-secondary)] leading-relaxed">
              {t.sections.developersSubtitle}
            </p>
          </div>
        </EditorialReveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEVELOPERS_DATA.map((dev) => (
            <StaggerCard key={dev.id}>
              <InteractiveSurfaceCard className="h-full">
                <article className="h-full rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] p-6 flex flex-col justify-between gap-6 transition-colors hover:border-[#C5A939]/55">
                  <div className="relative z-20 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-lg border border-[var(--awzan-border)] bg-[var(--awzan-surface-muted)] flex items-center justify-center font-mono-data text-sm font-semibold text-[var(--awzan-gold-text)]">
                        {dev.monogram}
                      </div>
                      <span className="text-xs text-[var(--awzan-ink-muted)]">
                        {dev.headquarters[locale]}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-[var(--awzan-ink)]">
                      {dev.name[locale]}
                    </h3>
                    <p className="text-sm text-[var(--awzan-ink-secondary)] leading-relaxed">
                      {dev.summary[locale]}
                    </p>
                  </div>
                  <Link
                    to={`/developers/${dev.slug}`}
                    className="relative z-20 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--awzan-gold-text)] hover:underline"
                  >
                    <span>{t.sections.exploreDeveloper}</span>
                    <DirectionalArrow className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </article>
              </InteractiveSurfaceCard>
            </StaggerCard>
          ))}
        </StaggerGrid>
      </section>

      {/* SECTION 8 — LIFESTYLE & AMENITIES */}
      <section className="border-t border-[var(--awzan-border)] bg-[var(--awzan-surface)]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-14 sm:py-24 space-y-10">
          <EditorialReveal>
            <div className="max-w-2xl space-y-2">
              <EditorialMaskText>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--awzan-ink)]">
                  {t.sections.amenitiesTitle}
                </h2>
              </EditorialMaskText>
              <p className="text-sm sm:text-base text-[var(--awzan-ink-secondary)] leading-relaxed">
                {t.sections.amenitiesSubtitle}
              </p>
            </div>
          </EditorialReveal>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {AMENITIES_DATA.map((amenity) => (
              <StaggerCard key={amenity.id}>
                <InteractiveSurfaceCard className="h-full">
                  <div className="relative z-20 h-full p-5 rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-bg)] space-y-3 transition-colors hover:border-[#C5A939]/55">
                    {renderAmenityIcon(amenity.iconName)}
                    <h3 className="text-base font-semibold text-[var(--awzan-ink)]">
                      {amenity.title[locale]}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--awzan-ink-secondary)] leading-relaxed">
                      {amenity.description[locale]}
                    </p>
                  </div>
                </InteractiveSurfaceCard>
              </StaggerCard>
            ))}

            <StaggerCard>
              <InteractiveSurfaceCard className="h-full">
                <Link
                  to="/properties"
                  className="relative z-20 h-full p-5 rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-accent-surface)] text-[var(--awzan-accent-ink)] flex flex-col justify-between gap-4 hover:opacity-95 transition-opacity"
                >
                  <span className="text-xs font-medium opacity-80">
                    {locale === 'ar' ? 'استكشاف المحفظة' : 'Portfolio Discovery'}
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-semibold">{t.hero.exploreCta}</span>
                    <DirectionalArrow className="w-4 h-4" aria-hidden="true" />
                  </div>
                </Link>
              </InteractiveSurfaceCard>
            </StaggerCard>
          </StaggerGrid>
        </div>
      </section>

      {/* SECTION 9 & 10 — CALL TO ACTION + CONTACT LEAD GENERATION */}
      <section className="border-t border-[var(--awzan-border)] bg-[var(--awzan-bg)]">
        <EditorialReveal className="mx-auto max-w-[1280px] px-4 sm:px-8 py-14 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <EditorialMaskText>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--awzan-ink)]">
                    {t.sections.ctaHeadline}
                  </h2>
                </EditorialMaskText>
                <p className="text-sm sm:text-base text-[var(--awzan-ink-secondary)] leading-relaxed">
                  {t.sections.ctaSupporting}
                </p>
              </div>

              <div className="pt-4 border-t border-[var(--awzan-border)] space-y-3 text-sm text-[var(--awzan-ink-secondary)]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 mt-1 text-[#C5A939] shrink-0" aria-hidden="true" />
                  <span>{VERIFIED_CONTACT.address[locale]}</span>
                </div>
                <div>
                  <a
                    href={`tel:${VERIFIED_CONTACT.phoneTel}`}
                    dir="ltr"
                    className="inline-flex items-center gap-3 hover:text-[var(--awzan-ink)] tabular-nums"
                  >
                    <Phone className="w-4 h-4 text-[#C5A939] shrink-0" aria-hidden="true" />
                    <span>{VERIFIED_CONTACT.phoneDisplay}</span>
                  </a>
                </div>
                <div>
                  <a
                    href={`mailto:${VERIFIED_CONTACT.email}`}
                    className="inline-flex items-center gap-3 hover:text-[var(--awzan-ink)] break-all"
                  >
                    <Mail className="w-4 h-4 text-[#C5A939] shrink-0" aria-hidden="true" />
                    <span>{VERIFIED_CONTACT.email}</span>
                  </a>
                </div>
              </div>

              <a
                href={VERIFIED_CONTACT.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-5 py-3 rounded-md text-xs font-semibold border border-[var(--awzan-border)] bg-[var(--awzan-surface)] text-[var(--awzan-ink)] hover:border-[#C5A939] transition-colors min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4 text-[#C5A939]" aria-hidden="true" />
                <span>{t.footer.whatsappCta}</span>
              </a>
            </div>

            <div className="lg:col-span-7 rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] p-5 sm:p-8 space-y-6">
              <div className="space-y-1.5">
                <h3 className="text-xl font-semibold text-[var(--awzan-ink)]">
                  {t.sections.contactTitle}
                </h3>
                <p className="text-sm text-[var(--awzan-ink-secondary)]">
                  {t.sections.contactSubtitle}
                </p>
              </div>
              <LeadCaptureForm />
            </div>
          </div>
        </EditorialReveal>
      </section>
    </div>
  );
}
