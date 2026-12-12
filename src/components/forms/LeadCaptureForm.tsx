import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { usePlatform } from '../../context/PlatformContext';
import { LOCATIONS_DATA, SERVICES_DATA } from '../../data/awzanData';
import type { LeadSubmissionResponse } from '../../types/awzan';
import { Button, SelectDropdown, TextArea, TextInput, useToast } from '../ui';

interface LeadCaptureFormProps {
  defaultService?: string;
  defaultLocation?: string;
  propertySlug?: string;
  compact?: boolean;
}

export function LeadCaptureForm({
  defaultService = '',
  defaultLocation = '',
  propertySlug,
  compact = false,
}: LeadCaptureFormProps) {
  const { locale, t } = usePlatform();
  const { toast } = useToast();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [interestedService, setInterestedService] = useState(defaultService || SERVICES_DATA[0].slug);
  const [preferredLocation, setPreferredLocation] = useState(defaultLocation || '');
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<LeadSubmissionResponse | null>(null);

  const validateClient = () => {
    const errors: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      errors.fullName =
        locale === 'ar' ? 'يرجى إدخال الاسم الكامل.' : 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email =
        locale === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.';
    }
    if (phone.replace(/\D/g, '').length < 7) {
      errors.phone =
        locale === 'ar' ? 'يرجى إدخال رقم هاتف صحيح.' : 'Please enter a valid phone number.';
    }
    if (!interestedService) {
      errors.interestedService =
        locale === 'ar' ? 'يرجى اختيار الخدمة المطلوبة.' : 'Please choose an interested service.';
    }
    return errors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const errors = validateClient();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          interestedService,
          preferredLocation,
          budget: budget.trim(),
          message: message.trim(),
          propertySlug,
          locale,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.errors) {
          setFieldErrors(data.errors);
        }
        const errMsg =
          data.error ||
          (locale === 'ar'
            ? 'تعذر إرسال الطلب حالياً. يرجى المحاولة مجدداً.'
            : 'Unable to submit your inquiry right now. Please try again.');
        setServerError(errMsg);
        toast.error(locale === 'ar' ? 'تعذر إرسال الطلب' : 'Inquiry Error', {
          description: errMsg,
        });
        return;
      }
      const resData = data as LeadSubmissionResponse;
      setSubmitted(resData);
      toast.success(t.form.successHeading, {
        description: `${t.form.referenceCode}: ${resData.id}`,
      });
    } catch {
      const netErr =
        locale === 'ar'
          ? 'حدث خطأ في الاتصال بالخادم.'
          : 'Network error while connecting to the server.';
      setServerError(netErr);
      toast.error(locale === 'ar' ? 'خطأ في الشبكة' : 'Connection Error', {
        description: netErr,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmitted(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setBudget('');
    setMessage('');
    setFieldErrors({});
    setServerError(null);
  };

  if (submitted) {
    return (
      <div className="rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-3 text-[var(--awzan-ink)]">
          <CheckCircle2 className="w-6 h-6 text-[#C5A939] shrink-0" aria-hidden="true" />
          <h3 className="text-lg font-semibold">{t.form.successHeading}</h3>
        </div>
        <p className="text-sm text-[var(--awzan-ink-secondary)] leading-relaxed">
          {submitted.message}
        </p>
        <div className="pt-2 border-t border-[var(--awzan-border)] flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--awzan-ink-muted)]">
          <span>
            {t.form.referenceCode}: <strong className="font-mono-data text-[var(--awzan-ink)]">{submitted.id}</strong>
          </span>
          <button
            type="button"
            onClick={resetForm}
            className="text-xs font-semibold text-[var(--awzan-gold-text)] hover:underline"
          >
            {t.form.sendAnother}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {serverError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 p-3.5 rounded-md border border-red-500/30 bg-red-500/10 text-xs text-red-700 dark:text-red-300"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <div className={`grid grid-cols-1 ${compact ? '' : 'sm:grid-cols-2'} gap-4`}>
        <TextInput
          label={`${t.form.fullName} *`}
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={fieldErrors.fullName}
          required
        />

        <TextInput
          label={`${t.form.email} *`}
          type="email"
          dir="ltr"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
          required
        />

        <TextInput
          label={`${t.form.phone} *`}
          type="tel"
          dir="ltr"
          placeholder="+971 50 ..."
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={fieldErrors.phone}
          required
        />

        <SelectDropdown
          label={`${t.form.interestedService} *`}
          value={interestedService}
          onChange={setInterestedService}
          placeholder={t.form.selectService}
          error={fieldErrors.interestedService}
          options={SERVICES_DATA.map((srv) => ({
            value: srv.slug,
            label: srv.title[locale],
          }))}
        />

        <SelectDropdown
          label={t.form.preferredLocation}
          value={preferredLocation}
          onChange={setPreferredLocation}
          placeholder={t.form.selectLocation}
          options={[
            { value: '', label: t.form.selectLocation },
            ...LOCATIONS_DATA.map((loc) => ({
              value: loc.slug,
              label: loc.name[locale],
            })),
          ]}
        />

        <TextInput
          label={t.form.budget}
          type="text"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          placeholder={t.form.budgetPlaceholder}
        />
      </div>

      <TextArea
        label={t.form.message}
        rows={compact ? 3 : 4}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={t.form.messagePlaceholder}
      />

      <Button
        type="submit"
        variant="primary"
        size="lg"
        loading={submitting}
        className="w-full sm:w-auto"
      >
        {submitting ? t.form.submitting : t.form.submit}
      </Button>
    </form>
  );
}
