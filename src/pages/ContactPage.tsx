import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';
import { SeoHead } from '../components/common/SeoHead';
import { LeadCaptureForm } from '../components/forms/LeadCaptureForm';
import { EditorialReveal, InteractiveSurfaceCard } from '../components/motion/MotionPrimitives';
import { usePlatform } from '../context/PlatformContext';
import { VERIFIED_CONTACT } from '../data/awzanData';

export function ContactPage() {
  const { locale, t } = usePlatform();

  return (
    <div>
      <SeoHead
        title={t.nav.contact}
        description={t.sections.contactSubtitle}
      />
      <PageHeader
        title={t.sections.contactTitle}
        subtitle={t.sections.contactSubtitle}
        breadcrumbs={[{ label: t.nav.contact }]}
      />

      <EditorialReveal className="mx-auto max-w-[1280px] px-4 sm:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <InteractiveSurfaceCard>
            <div className="relative z-20 rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] p-6 space-y-5">
              <h2 className="text-lg font-semibold text-[var(--awzan-ink)]">
                {t.footer.contactHeading}
              </h2>

              <div className="space-y-4 text-sm text-[var(--awzan-ink-secondary)]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 mt-1 text-[#C5A939] shrink-0" />
                  <div>
                    <div className="text-xs text-[var(--awzan-ink-muted)]">
                      {locale === 'ar' ? 'العنوان' : 'Office Address'}
                    </div>
                    <div className="text-[var(--awzan-ink)] mt-0.5">{VERIFIED_CONTACT.address[locale]}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 mt-1 text-[#C5A939] shrink-0" />
                  <div>
                    <div className="text-xs text-[var(--awzan-ink-muted)]">
                      {locale === 'ar' ? 'الهاتف والواتساب' : 'Phone & WhatsApp'}
                    </div>
                    <a
                      href={`tel:${VERIFIED_CONTACT.phoneTel}`}
                      dir="ltr"
                      className="text-[var(--awzan-ink)] hover:text-[var(--awzan-gold-text)] mt-0.5 inline-block tabular-nums"
                    >
                      {VERIFIED_CONTACT.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 mt-1 text-[#C5A939] shrink-0" />
                  <div>
                    <div className="text-xs text-[var(--awzan-ink-muted)]">
                      {locale === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                    </div>
                    <a
                      href={`mailto:${VERIFIED_CONTACT.email}`}
                      className="text-[var(--awzan-ink)] hover:text-[var(--awzan-gold-text)] mt-0.5 inline-block break-all"
                    >
                      {VERIFIED_CONTACT.email}
                    </a>
                  </div>
                </div>
              </div>

              <a
                href={VERIFIED_CONTACT.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md text-xs font-semibold bg-[#C5A939] text-[#111215] hover:bg-[#D4B94C] transition-colors min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t.footer.whatsappCta}</span>
              </a>
            </div>
          </InteractiveSurfaceCard>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] p-6 sm:p-8">
          <LeadCaptureForm />
        </div>
      </EditorialReveal>
    </div>
  );
}
