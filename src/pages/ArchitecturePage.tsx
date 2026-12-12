import { useEffect, useState } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { SeoHead } from '../components/common/SeoHead';
import {
  EditorialReveal,
  InteractiveSurfaceCard,
  StaggerCard,
  StaggerGrid,
} from '../components/motion/MotionPrimitives';
import { usePlatform } from '../context/PlatformContext';

interface ArchitectureSummary {
  serviceCount: number;
  locationCount: number;
  developerCount: number;
  samplePropertyCount: number;
  auditRecordsCount: number;
  storedInquiriesCount: number;
  rbacRoles: string[];
}

export function ArchitecturePage() {
  const { locale, t } = usePlatform();
  const [summary, setSummary] = useState<ArchitectureSummary | null>(null);

  useEffect(() => {
    fetch('/api/architecture-summary')
      .then((r) => r.json())
      .then((data) => setSummary(data))
      .catch(() => setSummary(null));
  }, []);

  const entities = [
    'Users & Roles (RBAC)',
    'Properties & PropertyImages',
    'PropertyAmenities',
    'Locations & Developers',
    'Projects & Services',
    'Leads & Customers',
    'Favorites & Comparisons',
    'MediaAssets & Translations',
    'SiteSettings & AuditLogs',
  ];

  const endpoints = [
    { method: 'GET', path: '/api/health', desc: 'Service availability probe' },
    { method: 'GET', path: '/api/properties', desc: 'Filtered, sorted, paginated property discovery' },
    { method: 'GET', path: '/api/properties/:slug', desc: 'Property detail record & similar recommendations' },
    { method: 'GET', path: '/api/locations', desc: 'Verified UAE communities & counts' },
    { method: 'GET', path: '/api/developers', desc: 'Verified developer reference profiles' },
    { method: 'GET', path: '/api/services', desc: 'Advisory service offerings' },
    { method: 'POST', path: '/api/leads', desc: 'Validated & sanitized lead intake with reference IDs' },
    { method: 'GET', path: '/sitemap.xml', desc: 'Bilingual hreflang XML sitemap' },
  ];

  return (
    <div>
      <SeoHead title={t.footer.architecture} description="AWZAN Real Estate platform architecture, domain entities, API contracts, and admin dashboard readiness." />
      <PageHeader
        title={t.footer.architecture}
        subtitle={
          locale === 'ar'
            ? 'البنية البرمجية وجاهزية لوحة التحكم المستقبلية وعقود واجهة برمجة التطبيقات.'
            : 'Domain schema, RBAC authorization model, REST API surface, and independent admin dashboard readiness.'
        }
        breadcrumbs={[{ label: t.footer.architecture }]}
      />

      <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-12 space-y-12">
        {summary && (
          <StaggerGrid className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Services', value: summary.serviceCount },
              { label: 'Locations', value: summary.locationCount },
              { label: 'Developers', value: summary.developerCount },
              { label: 'Showcase Units', value: summary.samplePropertyCount },
              { label: 'Audit Records', value: summary.auditRecordsCount },
              { label: 'Inquiries Logged', value: summary.storedInquiriesCount },
            ].map((stat) => (
              <StaggerCard key={stat.label}>
                <InteractiveSurfaceCard>
                  <div className="relative z-20 p-4 rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)]">
                    <div className="text-xs text-[var(--awzan-ink-muted)]">{stat.label}</div>
                    <div className="text-2xl font-bold tabular-nums mt-1">{stat.value}</div>
                  </div>
                </InteractiveSurfaceCard>
              </StaggerCard>
            ))}
          </StaggerGrid>
        )}

        <EditorialReveal className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <section className="lg:col-span-5 rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] p-6 space-y-4">
            <h2 className="text-lg font-semibold text-[var(--awzan-ink)]">
              Future Admin & Database Schema Readiness
            </h2>
            <p className="text-xs text-[var(--awzan-ink-secondary)] leading-relaxed">
              Administrative mutations remain strictly isolated from public visitors. Domain entities use UUID keys, localized EN/AR structures, soft-deletion timestamps, and server-side RBAC enforcement.
            </p>
            <ul className="space-y-2 text-xs text-[var(--awzan-ink)]">
              {entities.map((e) => (
                <li key={e} className="py-1.5 border-b border-[var(--awzan-border)] font-mono-data">
                  {e}
                </li>
              ))}
            </ul>
            {summary && (
              <div className="pt-2 text-xs text-[var(--awzan-ink-muted)]">
                RBAC Roles: {summary.rbacRoles.join(' · ')}
              </div>
            )}
          </section>

          <section className="lg:col-span-7 rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] p-6 space-y-4">
            <h2 className="text-lg font-semibold text-[var(--awzan-ink)]">
              Active REST API Endpoints
            </h2>
            <div className="divide-y divide-[var(--awzan-border)]">
              {endpoints.map((ep) => (
                <div key={ep.path} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3 font-mono-data" dir="ltr">
                    <span className="font-semibold text-[var(--awzan-gold-text)] w-10">{ep.method}</span>
                    <span className="text-[var(--awzan-ink)]">{ep.path}</span>
                  </div>
                  <span className="text-[var(--awzan-ink-secondary)]">{ep.desc}</span>
                </div>
              ))}
            </div>
          </section>
        </EditorialReveal>
      </div>
    </div>
  );
}
