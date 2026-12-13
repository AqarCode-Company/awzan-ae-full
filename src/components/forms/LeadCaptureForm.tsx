import { usePlatform } from '../../context/PlatformContext';

interface PreviewInquiryProps {
  defaultService?: string;
  defaultLocation?: string;
  propertySlug?: string;
  compact?: boolean;
}

export function LeadCaptureForm({ compact = false }: PreviewInquiryProps = {}) {
  const { locale } = usePlatform();
  return (
    <div className={`rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] ${compact ? 'p-5' : 'p-7'}`}>
      <p className="text-sm text-[var(--awzan-ink-secondary)]">
        {locale === 'ar' ? 'نموذج الاستفسار غير متاح في نسخة المعاينة.' : 'Online inquiries are not available in this preview.'}
      </p>
    </div>
  );
}
