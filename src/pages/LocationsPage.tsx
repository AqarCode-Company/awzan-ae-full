import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ArchitecturalImage } from '../components/common/ArchitecturalImage';
import { PageHeader } from '../components/common/PageHeader';
import { SeoHead } from '../components/common/SeoHead';
import {
  EditorialReveal,
  InteractiveSurfaceCard,
  ParallaxMediaFrame,
  SpringHoverMedia,
  StaggerCard,
  StaggerGrid,
} from '../components/motion/MotionPrimitives';
import { CurrencySelector } from '../components/properties/CurrencySelector';
import { PropertyCard } from '../components/properties/PropertyCard';
import { usePlatform } from '../context/PlatformContext';
import { LOCATIONS_DATA, SAMPLE_PROPERTIES_DATA } from '../data/awzanData';

export function LocationsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { locale, dir, t } = usePlatform();
  const DirectionalArrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

  if (slug) {
    const location = LOCATIONS_DATA.find((l) => l.slug === slug);
    if (!location) {
      return (
        <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-20 text-center space-y-4">
          <h1 className="text-2xl font-bold">{locale === 'ar' ? 'المنطقة غير موجودة' : 'Location Not Found'}</h1>
          <Link
            to="/locations"
            className="inline-flex px-5 py-2.5 rounded-md text-xs font-semibold bg-[var(--awzan-accent-surface)] text-[var(--awzan-accent-ink)]"
          >
            {t.nav.locations}
          </Link>
        </div>
      );
    }

    const related = SAMPLE_PROPERTIES_DATA.filter((p) => p.locationSlug === location.slug);

    return (
      <div>
        <SeoHead title={location.name[locale]} description={location.summary[locale]} />
        <PageHeader
          title={location.name[locale]}
          subtitle={location.summary[locale]}
          breadcrumbs={[
            { label: t.nav.locations, to: '/locations' },
            { label: location.name[locale] },
          ]}
        />

        <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-12 space-y-12">
          <EditorialReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <ParallaxMediaFrame className="lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[360px] rounded-xl border border-[var(--awzan-border)]">
                <ArchitecturalImage src={location.image} alt={location.name[locale]} loading="eager" />
              </ParallaxMediaFrame>

              <div className="lg:col-span-5 rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="text-xs font-medium text-[var(--awzan-gold-text)]">
                    {location.emirate[locale]}
                  </div>
                  <h2 className="text-xl font-semibold text-[var(--awzan-ink)]">
                    {locale === 'ar' ? 'نبذة عن المنطقة' : 'Community Overview'}
                  </h2>
                  <p className="text-sm text-[var(--awzan-ink-secondary)] leading-relaxed">
                    {location.editorialOverview[locale]}
                  </p>

                  <ul className="space-y-2.5 pt-2">
                    {location.highlights.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[var(--awzan-ink)]">
                        <CheckCircle2 className="w-4 h-4 mt-0.5 text-[#C5A939] shrink-0" />
                        <span>{item[locale]}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-3 pt-4 border-t border-[var(--awzan-border)]">
                  <Link
                    to={`/properties?location=${location.slug}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-xs font-semibold bg-[var(--awzan-accent-surface)] text-[var(--awzan-accent-ink)]"
                  >
                    <span>{t.hero.exploreCta}</span>
                    <DirectionalArrow className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to="/contact"
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-md text-xs font-semibold border border-[var(--awzan-border)] text-[var(--awzan-ink)]"
                  >
                    {t.nav.contact}
                  </Link>
                </div>
              </div>
            </div>
          </EditorialReveal>

          {related.length > 0 && (
            <section className="space-y-6 pt-8 border-t border-[var(--awzan-border)]">
              <EditorialReveal>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="text-2xl font-bold text-[var(--awzan-ink)]">
                    {locale === 'ar'
                      ? `نماذج عرض في ${location.name.ar}`
                      : `Showcase Residences in ${location.name.en}`}
                  </h2>
                  <CurrencySelector variant="dropdown" />
                </div>
              </EditorialReveal>
              <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {related.map((p) => (
                  <StaggerCard key={p.id}>
                    <PropertyCard property={p} />
                  </StaggerCard>
                ))}
              </StaggerGrid>
            </section>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <SeoHead
        title={t.sections.locationsTitle}
        description={t.sections.locationsSubtitle}
      />
      <PageHeader
        title={t.sections.locationsTitle}
        subtitle={t.sections.locationsSubtitle}
        breadcrumbs={[{ label: t.nav.locations }]}
      />

      <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-12">
        <StaggerGrid immediate className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {LOCATIONS_DATA.map((loc) => {
            const count = SAMPLE_PROPERTIES_DATA.filter((p) => p.locationSlug === loc.slug).length;
            return (
              <StaggerCard key={loc.id}>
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
                    <div className="relative z-20 p-6 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-[var(--awzan-ink-muted)]">
                          <span>{loc.emirate[locale]}</span>
                          <span className="tabular-nums">
                            {count} {locale === 'ar' ? 'نموذج عرض' : 'sample listing'}
                          </span>
                        </div>
                        <h2 className="text-lg font-semibold text-[var(--awzan-ink)] group-hover:text-[var(--awzan-gold-text)] transition-colors">
                          {loc.name[locale]}
                        </h2>
                        <p className="text-sm text-[var(--awzan-ink-secondary)] leading-relaxed">
                          {loc.summary[locale]}
                        </p>
                      </div>
                      <Link
                        to={`/locations/${loc.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--awzan-gold-text)] hover:underline"
                      >
                        <span>{t.sections.exploreLocation}</span>
                        <DirectionalArrow className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </article>
                </InteractiveSurfaceCard>
              </StaggerCard>
            );
          })}
        </StaggerGrid>
      </div>
    </div>
  );
}
