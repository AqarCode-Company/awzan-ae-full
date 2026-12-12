import { ArchitecturalImage } from '../components/common/ArchitecturalImage';
import { PageHeader } from '../components/common/PageHeader';
import { SeoHead } from '../components/common/SeoHead';
import {
  EditorialReveal,
  InteractiveSurfaceCard,
  ParallaxMediaFrame,
  StaggerCard,
  StaggerGrid,
} from '../components/motion/MotionPrimitives';
import { usePlatform } from '../context/PlatformContext';
import { CONTENT_MIGRATION_INVENTORY, VERIFIED_CONTACT } from '../data/awzanData';

export function AboutPage() {
  const { locale, t } = usePlatform();

  return (
    <div>
      <SeoHead
        title={locale === 'ar' ? 'عن أوزان للعقارات' : 'About AWZAN Real Estate'}
        description={VERIFIED_CONTACT.experienceStatement[locale]}
      />
      <PageHeader
        title={locale === 'ar' ? 'عن أوزان للعقارات' : 'About AWZAN Real Estate'}
        subtitle={VERIFIED_CONTACT.experienceStatement[locale]}
        breadcrumbs={[{ label: t.nav.about }]}
      />

      <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-12 space-y-16">
        <EditorialReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <ParallaxMediaFrame className="lg:col-span-5 min-h-[300px] rounded-xl border border-[var(--awzan-border)]">
              <ArchitecturalImage
                src="/src/assets/images/awzan_yas_island_waterfront_1797050814344.jpg"
                alt={locale === 'ar' ? 'مجتمعات أبوظبي ودبي السكنية' : 'Abu Dhabi and Dubai residential communities'}
                loading="eager"
              />
            </ParallaxMediaFrame>

            <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--awzan-ink)]">
                {locale === 'ar'
                  ? 'أكثر من عشر سنوات من الثقة في السوق العقاري الإماراتي'
                  : 'More Than Bricks and Mortar Across the UAE'}
              </h2>
              <p className="text-sm sm:text-base text-[var(--awzan-ink-secondary)] leading-relaxed">
                {locale === 'ar'
                  ? 'في أوزان للعقارات، نؤمن بأن المنزل أكثر من مجرد جدران؛ إنه مساحة لصناعة الذكريات وتأسيس حياة مستقرة أو نقطة انطلاق لاستثمار ناجح. على مدار أكثر من عشر سنوات في أبوظبي ودبي، بنينا سمعة قائمة على الفهم الدقيق للسوق المحلي والتواصل الواضح والتفاوض الشفاف.'
                  : 'At AWZAN Real Estate, we believe your home is more than bricks and mortar—it is the foundation for family life or a launchpad for long-term investment. For over ten years across Abu Dhabi and Dubai, our seasoned professionals have guided first-time buyers, homeowners, and investors through every step of property acquisition, off-plan selection, management, and financing.'}
              </p>
              <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
                {t.whyItems.map((item) => (
                  <StaggerCard key={item.num}>
                    <InteractiveSurfaceCard className="h-full">
                      <div className="relative z-20 h-full p-4 rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] space-y-1">
                        <div className="font-mono-data text-xs text-[var(--awzan-gold-text)]">{item.num}</div>
                        <div className="text-sm font-semibold text-[var(--awzan-ink)]">{item.title}</div>
                        <p className="text-xs text-[var(--awzan-ink-secondary)] leading-relaxed">{item.desc}</p>
                      </div>
                    </InteractiveSurfaceCard>
                  </StaggerCard>
                ))}
              </StaggerGrid>
            </div>
          </div>
        </EditorialReveal>

        <EditorialReveal className="space-y-6 pt-10 border-t border-[var(--awzan-border)]">
          <div className="max-w-3xl space-y-2">
            <h2 className="text-2xl font-bold text-[var(--awzan-ink)]">
              {locale === 'ar'
                ? 'تقرير فحص الموقع السابق وجرد المحتوى'
                : 'Website Audit & Content Migration Inventory'}
            </h2>
            <p className="text-sm text-[var(--awzan-ink-secondary)] leading-relaxed">
              {locale === 'ar'
                ? 'توثيق شفاف لما تم التحقق منه وتصحيحه من الموقع الأصلي (awzan.org) دون اختلاق بيانات غير موثقة.'
                : 'Verified content inventory documenting assets, corrected technical defects, and preserved business records migrated from awzan.org.'}
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)]">
            <table className="w-full text-start border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-[var(--awzan-border)] bg-[var(--awzan-surface-muted)]/60 text-xs font-semibold text-[var(--awzan-ink)]">
                  <th className="py-3.5 px-4 text-start">{locale === 'ar' ? 'المصدر الأصلي' : 'Original Source'}</th>
                  <th className="py-3.5 px-4 text-start">{locale === 'ar' ? 'النوع' : 'Asset Type'}</th>
                  <th className="py-3.5 px-4 text-start">{locale === 'ar' ? 'القسم' : 'Page'}</th>
                  <th className="py-3.5 px-4 text-start">{locale === 'ar' ? 'الحالة السابقة' : 'Audit Status'}</th>
                  <th className="py-3.5 px-4 text-start">{locale === 'ar' ? 'حالة الترحيل' : 'Migration'}</th>
                  <th className="py-3.5 px-4 text-start">{locale === 'ar' ? 'التفاصيل' : 'Engineering Notes'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--awzan-border)] text-xs">
                {CONTENT_MIGRATION_INVENTORY.map((row) => (
                  <tr key={row.id} className="align-top">
                    <td className="py-3.5 px-4 font-mono-data text-[11px] text-[var(--awzan-ink)] break-all max-w-[200px]" dir="ltr">
                      {row.originalUrl}
                    </td>
                    <td className="py-3.5 px-4 text-[var(--awzan-ink-secondary)] whitespace-nowrap">{row.assetType}</td>
                    <td className="py-3.5 px-4 text-[var(--awzan-ink)] font-medium">{row.associatedPage}</td>
                    <td className="py-3.5 px-4 text-[var(--awzan-gold-text)] font-medium whitespace-nowrap">
                      {row.verificationStatus}
                    </td>
                    <td className="py-3.5 px-4 text-[var(--awzan-ink)] whitespace-nowrap">{row.migrationStatus}</td>
                    <td className="py-3.5 px-4 text-[var(--awzan-ink-secondary)] leading-relaxed max-w-sm">
                      {row.notes[locale]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </EditorialReveal>
      </div>
    </div>
  );
}
