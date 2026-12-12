import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ArchitecturalImage } from '../components/common/ArchitecturalImage';
import { PageHeader } from '../components/common/PageHeader';
import { SeoHead } from '../components/common/SeoHead';
import { LeadCaptureForm } from '../components/forms/LeadCaptureForm';
import {
  EditorialReveal,
  InteractiveSurfaceCard,
  ParallaxMediaFrame,
  SpringHoverMedia,
  StaggerCard,
  StaggerGrid,
} from '../components/motion/MotionPrimitives';
import { Accordion, type AccordionItem } from '../components/ui';
import { usePlatform } from '../context/PlatformContext';
import { SERVICES_DATA } from '../data/awzanData';

export function ServicesPage() {
  const { slug } = useParams<{ slug: string }>();
  const { locale, dir, t } = usePlatform();
  const DirectionalArrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const advisoryFaqs: AccordionItem[] = [
    {
      id: 'faq-1',
      question:
        locale === 'ar'
          ? 'كيف يتم التحقق من توفر الوحدات قبل المعاينة؟'
          : 'How does AWZAN verify unit availability before a viewing?',
      answer:
        locale === 'ar'
          ? 'يتواصل فريقنا مباشرة مع المالك أو المطور العقاري المعتمد لتأكيد الحالة الحالية للوحدة والسعر المعتمد قبل تحديد موعد المعاينة.'
          : 'Our advisors confirm live availability, title status, and current pricing directly with the property owner or authorized developer prior to scheduling any viewing.',
    },
    {
      id: 'faq-2',
      question:
        locale === 'ar'
          ? 'هل تشمل خدماتكم أبوظبي ودبي معاً؟'
          : 'Do your advisory services cover both Abu Dhabi and Dubai?',
      answer:
        locale === 'ar'
          ? 'نعم، يقع مكتبنا في أبوظبي ونغطي أبرز المجتمعات السكنية في أبوظبي (مثل جزيرة ياس) ودبي (مثل نخلة جميرا ودبي مارينا ودبي هيلز ووسط المدينة وتاون سكوير).'
          : 'Yes. Operating from Abu Dhabi, our advisors serve residential and investment clients across Abu Dhabi (including Yas Island) and key Dubai communities.',
    },
    {
      id: 'faq-3',
      question:
        locale === 'ar'
          ? 'هل تقدمون دعماً للمشترين لأول مرة والتمويل العقاري؟'
          : 'Do you support first-time buyers and mortgage readiness?',
      answer:
        locale === 'ar'
          ? 'بالتأكيد، نرافق المشترين لأول مرة في تجهيز المستندات وفهم خطوات التقييم العقاري والمعاينات ونقل الملكية بشفافية كاملة.'
          : 'Yes. We guide first-time buyers through documentation readiness, valuation coordination, property inspections, and transparent transfer steps.',
    },
  ];

  if (slug) {
    const service = SERVICES_DATA.find((s) => s.slug === slug);
    if (!service) {
      return (
        <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-20 text-center space-y-4">
          <h1 className="text-2xl font-bold">{locale === 'ar' ? 'الخدمة غير موجودة' : 'Service Not Found'}</h1>
          <Link
            to="/services"
            className="inline-flex px-5 py-2.5 rounded-md text-xs font-semibold bg-[var(--awzan-accent-surface)] text-[var(--awzan-accent-ink)]"
          >
            {t.nav.services}
          </Link>
        </div>
      );
    }

    return (
      <div>
        <SeoHead title={service.title[locale]} description={service.fullDescription[locale]} />
        <PageHeader
          title={`${service.number}. ${service.title[locale]}`}
          subtitle={service.shortDescription[locale]}
          breadcrumbs={[
            { label: t.nav.services, to: '/services' },
            { label: service.title[locale] },
          ]}
        />

        <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-8">
            <EditorialReveal>
              <ParallaxMediaFrame className="aspect-[16/10] rounded-xl border border-[var(--awzan-border)]">
                <ArchitecturalImage src={service.image} alt={service.title[locale]} loading="eager" />
              </ParallaxMediaFrame>
            </EditorialReveal>

            <EditorialReveal className="space-y-4">
              <h2 className="text-xl font-semibold text-[var(--awzan-ink)]">
                {locale === 'ar' ? 'نطاق العمل والاستشارة' : 'Advisory Scope'}
              </h2>
              <p className="text-sm sm:text-base text-[var(--awzan-ink-secondary)] leading-relaxed">
                {service.fullDescription[locale]}
              </p>
            </EditorialReveal>

            <EditorialReveal className="space-y-3 pt-6 border-t border-[var(--awzan-border)]">
              <h3 className="text-base font-semibold text-[var(--awzan-ink)]">
                {locale === 'ar' ? 'ما يقدمه فريق أوزان' : 'Key Deliverables'}
              </h3>
              <ul className="space-y-3">
                {service.deliverables.map((del, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-[var(--awzan-ink)]">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 text-[#C5A939] shrink-0" />
                    <span>{del[locale]}</span>
                  </li>
                ))}
              </ul>
            </EditorialReveal>

            <EditorialReveal className="space-y-4 pt-6 border-t border-[var(--awzan-border)]">
              <h3 className="text-base font-semibold text-[var(--awzan-ink)]">
                {locale === 'ar' ? 'أسئلة شائعة حول الخدمة' : 'Common Advisory Questions'}
              </h3>
              <Accordion items={advisoryFaqs} />
            </EditorialReveal>
          </div>

          <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] p-6 sm:p-8 space-y-5">
            <h2 className="text-lg font-semibold text-[var(--awzan-ink)]">
              {locale === 'ar' ? `طلب استشارة — ${service.title.ar}` : `Request ${service.title.en}`}
            </h2>
            <LeadCaptureForm defaultService={service.slug} compact />
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div>
      <SeoHead title={t.sections.servicesTitle} description={t.sections.servicesSubtitle} />
      <PageHeader
        title={t.sections.servicesTitle}
        subtitle={t.sections.servicesSubtitle}
        breadcrumbs={[{ label: t.nav.services }]}
      />

      <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-12 space-y-12">
        <StaggerGrid immediate className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SERVICES_DATA.map((service) => (
            <StaggerCard key={service.id}>
              <InteractiveSurfaceCard className="h-full">
                <article className="h-full group rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] overflow-hidden flex flex-col transition-colors hover:border-[#C5A939]/55">
                  <div className="aspect-[16/9] overflow-hidden bg-[var(--awzan-surface-muted)]">
                    <SpringHoverMedia>
                      <ArchitecturalImage
                        src={service.image}
                        alt={service.title[locale]}
                        className="w-full h-full object-cover"
                      />
                    </SpringHoverMedia>
                  </div>
                  <div className="relative z-20 p-6 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                      <span className="font-mono-data text-xs font-medium text-[var(--awzan-gold-text)]">
                        {service.number}.
                      </span>
                      <h2 className="text-xl font-semibold text-[var(--awzan-ink)] group-hover:text-[var(--awzan-gold-text)] transition-colors">
                        {service.title[locale]}
                      </h2>
                      <p className="text-sm text-[var(--awzan-ink-secondary)] leading-relaxed">
                        {service.fullDescription[locale]}
                      </p>
                    </div>
                    <Link
                      to={`/services/${service.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--awzan-gold-text)] hover:underline"
                    >
                      <span>{t.sections.learnMore}</span>
                      <DirectionalArrow className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              </InteractiveSurfaceCard>
            </StaggerCard>
          ))}
        </StaggerGrid>

        <EditorialReveal className="max-w-3xl space-y-4">
          <h2 className="text-2xl font-bold text-[var(--awzan-ink)]">
            {locale === 'ar' ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
          </h2>
          <Accordion items={advisoryFaqs} />
        </EditorialReveal>
      </div>
    </div>
  );
}
