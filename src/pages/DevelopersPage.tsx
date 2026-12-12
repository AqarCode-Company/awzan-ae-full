import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '../components/common/PageHeader';
import { SeoHead } from '../components/common/SeoHead';
import {
  EditorialReveal,
  InteractiveSurfaceCard,
  StaggerCard,
  StaggerGrid,
} from '../components/motion/MotionPrimitives';
import { CurrencySelector } from '../components/properties/CurrencySelector';
import { PropertyCard } from '../components/properties/PropertyCard';
import { usePlatform } from '../context/PlatformContext';
import { DEVELOPERS_DATA, SAMPLE_PROPERTIES_DATA } from '../data/awzanData';

export function DevelopersPage() {
  const { slug } = useParams<{ slug: string }>();
  const { locale, dir, t } = usePlatform();
  const DirectionalArrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

  if (slug) {
    const dev = DEVELOPERS_DATA.find((d) => d.slug === slug);
    if (!dev) {
      return (
        <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-20 text-center space-y-4">
          <h1 className="text-2xl font-bold">{locale === 'ar' ? 'المطور غير موجود' : 'Developer Not Found'}</h1>
          <Link
            to="/developers"
            className="inline-flex px-5 py-2.5 rounded-md text-xs font-semibold bg-[var(--awzan-accent-surface)] text-[var(--awzan-accent-ink)]"
          >
            {t.nav.developers}
          </Link>
        </div>
      );
    }

    const related = SAMPLE_PROPERTIES_DATA.filter((p) => p.developerSlug === dev.slug);

    return (
      <div>
        <SeoHead title={dev.name[locale]} description={dev.summary[locale]} />
        <PageHeader
          title={dev.name[locale]}
          subtitle={dev.summary[locale]}
          breadcrumbs={[
            { label: t.nav.developers, to: '/developers' },
            { label: dev.name[locale] },
          ]}
        />

        <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-12 space-y-12">
          <EditorialReveal>
            <div className="rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-3 flex flex-col items-start gap-4">
                <div className="w-20 h-20 rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface-muted)] flex items-center justify-center font-mono-data text-2xl font-bold text-[var(--awzan-gold-text)]">
                  {dev.monogram}
                </div>
                <div className="text-xs text-[var(--awzan-ink-muted)]">{dev.headquarters[locale]}</div>
              </div>

              <div className="lg:col-span-9 space-y-5">
                <h2 className="text-xl font-semibold text-[var(--awzan-ink)]">
                  {locale === 'ar' ? 'مرجع المحفظة العقارية' : 'Portfolio Advisory Brief'}
                </h2>
                <p className="text-sm sm:text-base text-[var(--awzan-ink-secondary)] leading-relaxed">
                  {dev.editorialNote[locale]}
                </p>

                <ul className="space-y-2.5">
                  {dev.focusAreas.map((area, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-[var(--awzan-ink)]">
                      <CheckCircle2 className="w-4 h-4 mt-0.5 text-[#C5A939] shrink-0" />
                      <span>{area[locale]}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 border-t border-[var(--awzan-border)] flex flex-wrap gap-3">
                  <Link
                    to={`/properties?developer=${dev.slug}`}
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
            <section className="space-y-6">
              <EditorialReveal>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="text-2xl font-bold text-[var(--awzan-ink)]">
                    {locale === 'ar' ? `نماذج عرض — ${dev.name.ar}` : `Showcase Units — ${dev.name.en}`}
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
      <SeoHead title={t.sections.developersTitle} description={t.sections.developersSubtitle} />
      <PageHeader
        title={t.sections.developersTitle}
        subtitle={t.sections.developersSubtitle}
        breadcrumbs={[{ label: t.nav.developers }]}
      />

      <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-12">
        <StaggerGrid immediate className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEVELOPERS_DATA.map((dev) => (
            <StaggerCard key={dev.id}>
              <InteractiveSurfaceCard className="h-full">
                <article className="h-full rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] p-6 flex flex-col justify-between gap-6 transition-colors hover:border-[#C5A939]/55">
                  <div className="relative z-20 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-lg border border-[var(--awzan-border)] bg-[var(--awzan-surface-muted)] flex items-center justify-center font-mono-data text-sm font-bold text-[var(--awzan-gold-text)]">
                        {dev.monogram}
                      </div>
                      <span className="text-xs text-[var(--awzan-ink-muted)]">{dev.headquarters[locale]}</span>
                    </div>
                    <h2 className="text-lg font-semibold text-[var(--awzan-ink)]">{dev.name[locale]}</h2>
                    <p className="text-sm text-[var(--awzan-ink-secondary)] leading-relaxed">
                      {dev.summary[locale]}
                    </p>
                  </div>
                  <Link
                    to={`/developers/${dev.slug}`}
                    className="relative z-20 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--awzan-gold-text)] hover:underline"
                  >
                    <span>{t.sections.exploreDeveloper}</span>
                    <DirectionalArrow className="w-3.5 h-3.5" />
                  </Link>
                </article>
              </InteractiveSurfaceCard>
            </StaggerCard>
          ))}
        </StaggerGrid>
      </div>
    </div>
  );
}
