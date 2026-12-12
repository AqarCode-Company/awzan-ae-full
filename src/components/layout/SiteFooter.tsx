import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePlatform } from '../../context/PlatformContext';
import { LOCATIONS_DATA, VERIFIED_CONTACT } from '../../data/awzanData';

export function SiteFooter() {
  const { locale, t, setCookieModalOpen } = usePlatform();

  return (
    <footer className="border-t border-[var(--awzan-border)] bg-[var(--awzan-surface)] text-[var(--awzan-ink)]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand & Verified Intro */}
          <div className="lg:col-span-4 space-y-4">
            <Link
              to="/"
              className="inline-block text-xl font-bold tracking-tight text-[var(--awzan-ink)]"
            >
              {t.brandFull}
            </Link>
            <p className="text-sm leading-relaxed text-[var(--awzan-ink-secondary)] max-w-sm">
              {t.footer.intro}
            </p>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-semibold text-[var(--awzan-ink)]">{t.footer.navigation}</h3>
            <ul className="space-y-2.5 text-sm text-[var(--awzan-ink-secondary)]">
              <li>
                <Link to="/properties" className="hover:text-[var(--awzan-gold-text)] transition-colors">
                  {t.nav.properties}
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[var(--awzan-gold-text)] transition-colors">
                  {t.nav.services}
                </Link>
              </li>
              <li>
                <Link to="/developers" className="hover:text-[var(--awzan-gold-text)] transition-colors">
                  {t.nav.developers}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[var(--awzan-gold-text)] transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[var(--awzan-gold-text)] transition-colors">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Verified Locations */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-sm font-semibold text-[var(--awzan-ink)]">{t.footer.locations}</h3>
            <ul className="space-y-2.5 text-sm text-[var(--awzan-ink-secondary)]">
              {LOCATIONS_DATA.map((loc) => (
                <li key={loc.id}>
                  <Link
                    to={`/locations/${loc.slug}`}
                    className="hover:text-[var(--awzan-gold-text)] transition-colors"
                  >
                    {loc.name[locale]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Verified Abu Dhabi Contact Info */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-sm font-semibold text-[var(--awzan-ink)]">
              {t.footer.contactHeading}
            </h3>
            <ul className="space-y-3 text-sm text-[var(--awzan-ink-secondary)]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[var(--awzan-gold)]" aria-hidden="true" />
                <span>{VERIFIED_CONTACT.address[locale]}</span>
              </li>
              <li>
                <a
                  href={`tel:${VERIFIED_CONTACT.phoneTel}`}
                  dir="ltr"
                  className="inline-flex items-center gap-2.5 hover:text-[var(--awzan-gold-text)] transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 shrink-0 text-[var(--awzan-gold)]" aria-hidden="true" />
                  <span>{VERIFIED_CONTACT.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${VERIFIED_CONTACT.email}`}
                  className="inline-flex items-center gap-2.5 hover:text-[var(--awzan-gold-text)] transition-colors break-all"
                >
                  <Mail className="w-4 h-4 shrink-0 text-[var(--awzan-gold)]" aria-hidden="true" />
                  <span>{VERIFIED_CONTACT.email}</span>
                </a>
              </li>
            </ul>
            <a
              href={VERIFIED_CONTACT.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-xs font-semibold bg-[var(--awzan-accent-surface)] text-[var(--awzan-accent-ink)] hover:opacity-90 transition-opacity min-h-[40px]"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>{t.footer.whatsappCta}</span>
            </a>
          </div>
        </div>

        {/* Quiet Legal Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-[var(--awzan-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--awzan-ink-muted)]">
          <p>{t.footer.copyright}</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/privacy" className="hover:text-[var(--awzan-ink)] transition-colors">
              {t.footer.privacy}
            </Link>
            <Link to="/terms" className="hover:text-[var(--awzan-ink)] transition-colors">
              {t.footer.terms}
            </Link>
            <Link to="/architecture" className="hover:text-[var(--awzan-ink)] transition-colors">
              {t.footer.architecture}
            </Link>
            <button
              type="button"
              onClick={() => setCookieModalOpen(true)}
              className="hover:text-[var(--awzan-gold-text)] transition-colors"
            >
              {locale === 'ar' ? 'إعدادات ملفات تعريف الارتباط' : 'Cookie Settings'}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
