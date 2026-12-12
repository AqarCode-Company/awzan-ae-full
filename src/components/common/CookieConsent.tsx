import { ChevronDown, Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlatform } from '../../context/PlatformContext';
import { LUXURY_SPRING } from '../motion/MotionPrimitives';
import { Button, ModalDialog, Switch, useToast } from '../ui';

interface StorageEntry {
  key: string;
  provider: string;
  type: string;
  retention: { en: string; ar: string };
  purpose: { en: string; ar: string };
}

interface CookieCategorySpec {
  id: 'essential' | 'functional' | 'analytics' | 'marketing';
  locked?: boolean;
  title: { en: string; ar: string };
  description: { en: string; ar: string };
  entries: StorageEntry[];
}

const COOKIE_CATEGORIES: CookieCategorySpec[] = [
  {
    id: 'essential',
    locked: true,
    title: {
      en: 'Strictly Necessary Cookies & Storage',
      ar: 'ملفات الارتباط والتخزين الضرورية',
    },
    description: {
      en: 'Required for core platform security, language direction (Arabic RTL / English LTR), display theme, and storing your consent record.',
      ar: 'ضرورية لأمان المنصة وتحديد اتجاه اللغة (العربية / الإنجليزية) ومظهر العرض وحفظ سجل موافقتك.',
    },
    entries: [
      {
        key: 'awzan_cookie_consent',
        provider: 'AWZAN Platform',
        type: 'localStorage',
        retention: { en: '12 months', ar: '١٢ شهراً' },
        purpose: {
          en: 'Stores your granular cookie category choices and consent timestamp.',
          ar: 'يحفظ اختياراتك التفصيلية لفئات ملفات تعريف الارتباط وتاريخ التحديث.',
        },
      },
      {
        key: 'awzan_locale',
        provider: 'AWZAN Platform',
        type: 'localStorage',
        retention: { en: 'Persistent', ar: 'دائم' },
        purpose: {
          en: 'Preserves selected Arabic (RTL) or English (LTR) interface language.',
          ar: 'يحفظ لغة الواجهة المختارة بين العربية والإنجليزية.',
        },
      },
      {
        key: 'awzan_theme',
        provider: 'AWZAN Platform',
        type: 'localStorage',
        retention: { en: 'Persistent', ar: 'دائم' },
        purpose: {
          en: 'Preserves Light, Dark, or Auto system appearance preference.',
          ar: 'يحفظ تفضيل المظهر الفاتح أو الداكن أو التلقائي.',
        },
      },
    ],
  },
  {
    id: 'functional',
    title: {
      en: 'Functional & Portfolio Preferences',
      ar: 'تفضيلات الوظائف والمحفظة العقارية',
    },
    description: {
      en: 'Enables multi-currency display persistence (AED, USD, EUR, GBP), saved residence bookmarks, and side-by-side comparison lists.',
      ar: 'يمكّن حفظ عملة العرض المختارة (درهم، دولار، يورو، جنيه) وقائمة العقارات المحفوظة وجدول المقارنة.',
    },
    entries: [
      {
        key: 'awzan_currency',
        provider: 'AWZAN Platform',
        type: 'localStorage',
        retention: { en: 'Persistent', ar: 'دائم' },
        purpose: {
          en: 'Remembers your preferred valuation currency across listings and calculator.',
          ar: 'يحفظ عملة العرض المختارة عبر القوائم وحاسبة التمويل.',
        },
      },
      {
        key: 'awzan_favorites',
        provider: 'AWZAN Platform',
        type: 'localStorage',
        retention: { en: 'Persistent', ar: 'دائم' },
        purpose: {
          en: 'Maintains your bookmarked residential showcase units locally.',
          ar: 'يحفظ قائمة الوحدات السكنية المفضلة محلياً في متصفحك.',
        },
      },
      {
        key: 'awzan_compare',
        provider: 'AWZAN Platform',
        type: 'localStorage',
        retention: { en: 'Persistent', ar: 'دائم' },
        purpose: {
          en: 'Stores up to three selected properties for specification comparison.',
          ar: 'يخزن حتى ٣ عقارات مختارة للمقارنة التفصيلية.',
        },
      },
    ],
  },
  {
    id: 'analytics',
    title: {
      en: 'Performance & Advisory Analytics',
      ar: 'تحليلات الأداء وتجربة التصفح',
    },
    description: {
      en: 'Helps AWZAN understand aggregated community and service interest across Abu Dhabi and Dubai without third-party advertising trackers.',
      ar: 'يساعد أوزان على فهم الاهتمام الإجمالي بالمناطق والخدمات في أبوظبي ودبي دون أدوات تتبع إعلانية.',
    },
    entries: [
      {
        key: 'awzan_nav_telemetry',
        provider: 'AWZAN Platform (First-Party)',
        type: 'Session / Aggregated',
        retention: { en: 'Session', ar: 'خلال الجلسة' },
        purpose: {
          en: 'Measures aggregated page performance and community discovery demand.',
          ar: 'يقيس سرعة الصفحات والإقبال العام على المناطق السكنية دون تحديد الهوية.',
        },
      },
    ],
  },
  {
    id: 'marketing',
    title: {
      en: 'Tailored Property Briefings',
      ar: 'التنبيهات العقارية المخصصة',
    },
    description: {
      en: 'Allows our advisory team to tailor off-plan release updates and portfolio briefings relevant to the UAE communities you explore.',
      ar: 'يتيح لفريقنا الاستشاري مواءمة تحديثات المشاريع قيد الإنشاء والفرص المناسبة للمناطق التي تصفحتها.',
    },
    entries: [
      {
        key: 'awzan_briefing_context',
        provider: 'AWZAN Advisory',
        type: 'Inquiry Context',
        retention: { en: '90 days', ar: '٩٠ يوماً' },
        purpose: {
          en: 'Associates preferred emirate and service type only when you submit a consultation.',
          ar: 'يربط الإمارة المفضلة ونوع الخدمة فقط عند إرسالك لطلب استشارة.',
        },
      },
    ],
  },
];

export function CookieConsent() {
  const {
    locale,
    t,
    cookieConsent,
    cookieModalOpen,
    setCookieModalOpen,
    saveCookieConsent,
  } = usePlatform();
  const { toast } = useToast();

  const [functional, setFunctional] = useState(true);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [expandedCat, setExpandedCat] = useState<string | null>('essential');

  useEffect(() => {
    if (cookieConsent) {
      setFunctional(cookieConsent.functional);
      setAnalytics(cookieConsent.analytics);
      setMarketing(cookieConsent.marketing);
    }
  }, [cookieConsent, cookieModalOpen]);

  const handleAcceptAll = () => {
    saveCookieConsent({ functional: true, analytics: true, marketing: true });
    toast.success(
      locale === 'ar'
        ? 'تم حفظ تفضيلات ملفات تعريف الارتباط'
        : 'Cookie preferences saved',
      {
        description:
          locale === 'ar'
            ? 'تم تفعيل جميع الفئات لتجربة متكاملة.'
            : 'All privacy and portfolio preference categories are active.',
      }
    );
  };

  const handleEssentialOnly = () => {
    saveCookieConsent({ functional: false, analytics: false, marketing: false });
    toast.info(
      locale === 'ar'
        ? 'تم اعتماد ملفات الارتباط الأساسية فقط'
        : 'Essential cookies only enabled',
      {
        description:
          locale === 'ar'
            ? 'يمكنك تعديل اختياراتك في أي وقت من أسفل الصفحة.'
            : 'You can update your choices anytime from the footer.',
      }
    );
  };

  const handleSaveCustom = () => {
    saveCookieConsent({ functional, analytics, marketing });
    toast.success(
      locale === 'ar'
        ? 'تم تحديث إعدادات الخصوصية'
        : 'Privacy preferences updated',
      {
        description:
          locale === 'ar'
            ? 'تم تطبيق اختياراتك بنجاح.'
            : 'Your custom cookie preferences have been saved.',
      }
    );
  };

  const showBottomBanner = cookieConsent === null && !cookieModalOpen;

  return (
    <>
      {/* Bottom Docked Cookie Consent Banner */}
      <AnimatePresence>
        {showBottomBanner && (
          <motion.aside
            role="region"
            aria-label={locale === 'ar' ? 'إشعار ملفات تعريف الارتباط' : 'Cookie consent notice'}
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 32, scale: 0.98 }}
            transition={LUXURY_SPRING}
            className="fixed bottom-16 lg:bottom-5 inset-x-3 sm:inset-x-6 z-40 pointer-events-none"
          >
            <div className="pointer-events-auto mx-auto max-w-[1280px] rounded-xl border border-[var(--awzan-border-strong)] bg-[var(--awzan-surface)]/96 backdrop-blur-xl shadow-2xl p-4 sm:p-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-lg border border-[var(--awzan-border)] bg-[var(--awzan-bg)] flex items-center justify-center shrink-0">
                    <Cookie className="w-5 h-5 text-[#C5A939]" aria-hidden="true" />
                  </div>

                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-semibold text-[var(--awzan-ink)]">
                        {locale === 'ar'
                          ? 'إدارة ملفات تعريف الارتباط والخصوصية'
                          : 'Privacy & Cookie Preferences'}
                      </h2>
                    </div>
                    <p className="text-xs text-[var(--awzan-ink-secondary)] leading-relaxed max-w-3xl">
                      {locale === 'ar'
                        ? 'تستخدم أوزان للعقارات ملفات تخزين أساسية لحفظ اللغة والمظهر، وتخزيناً اختيارياً لدعم العملات والمحفوظات وتحسين تجربة البحث. يمكنك التخصيص أو مراجعة التفاصيل الكاملة في '
                        : 'AWZAN Real Estate uses essential storage for language, security, and theme, plus optional categories for multi-currency persistence, saved residences, and aggregated analytics. Review details in our '}
                      <Link
                        to="/privacy"
                        className="font-medium text-[var(--awzan-gold-text)] hover:underline"
                      >
                        {t.footer.privacy}
                      </Link>
                      .
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setCookieModalOpen(true)}
                    leftIcon={<SlidersHorizontal className="w-3.5 h-3.5 text-[#C5A939]" aria-hidden="true" />}
                  >
                    {locale === 'ar' ? 'تخصيص' : 'Customize'}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleEssentialOnly}
                  >
                    {locale === 'ar' ? 'الأساسية فقط' : 'Essential Only'}
                  </Button>

                  <Button
                    type="button"
                    variant="gold"
                    size="sm"
                    onClick={handleAcceptAll}
                  >
                    {locale === 'ar' ? 'قبول الكل' : 'Accept All'}
                  </Button>

                  <motion.button
                    type="button"
                    onClick={handleEssentialOnly}
                    aria-label={t.nav.close}
                    whileHover={{ rotate: 90, scale: 1.08 }}
                    whileTap={{ scale: 0.9 }}
                    transition={LUXURY_SPRING}
                    className="w-9 h-9 rounded-md border border-[var(--awzan-border)] bg-[var(--awzan-bg)] text-[var(--awzan-ink-muted)] hover:text-[var(--awzan-ink)] hover:border-[#C5A939] inline-flex items-center justify-center transition-colors"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Deep Enterprise Cookie Preferences Center Modal */}
      <ModalDialog
        open={cookieModalOpen}
        onClose={() => setCookieModalOpen(false)}
        title={
          locale === 'ar'
            ? 'مركز إعدادات الخصوصية وملفات تعريف الارتباط'
            : 'Privacy & Cookie Preference Center'
        }
        closeLabel={t.nav.close}
      >
        <div className="space-y-6">
          {/* Commitment Summary Header */}
          <div className="rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-bg)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#C5A939] mt-0.5 shrink-0" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-xs sm:text-sm font-medium text-[var(--awzan-ink)]">
                  {locale === 'ar'
                    ? 'تحكم شفاف ومباشر في بيانات التصفح المحلية'
                    : 'Transparent First-Party Storage & Privacy Controls'}
                </p>
                <p className="text-xs text-[var(--awzan-ink-secondary)] leading-relaxed">
                  {locale === 'ar'
                    ? 'لا تبيع أوزان للعقارات بيانات الزوار ولا تشغّل أي أدوات إعلانية لجهات خارجية. فعّل أو عطّل كل فئة أدناه أو استعرض مفاتيح التخزين الفعلية.'
                    : 'AWZAN Real Estate does not sell visitor data or load third-party ad pixels. Enable or disable each category below and inspect exact browser keys.'}
                </p>
                {cookieConsent?.updatedAt && (
                  <p className="text-[11px] font-mono-data text-[var(--awzan-ink-muted)] pt-0.5">
                    {locale === 'ar' ? 'آخر تحديث:' : 'Last saved:'}{' '}
                    {new Date(cookieConsent.updatedAt).toLocaleString(locale === 'ar' ? 'ar-AE' : 'en-AE')} · v
                    {cookieConsent.consentVersion}
                  </p>
                )}
              </div>
            </div>

            <Link
              to="/privacy"
              onClick={() => setCookieModalOpen(false)}
              className="text-xs font-semibold text-[var(--awzan-gold-text)] hover:underline whitespace-nowrap shrink-0"
            >
              {t.footer.privacy}
            </Link>
          </div>

          {/* Granular Category Accordions + Switches */}
          <div className="space-y-3">
            {COOKIE_CATEGORIES.map((cat) => {
              const isExpanded = expandedCat === cat.id;
              const isChecked =
                cat.id === 'essential'
                  ? true
                  : cat.id === 'functional'
                    ? functional
                    : cat.id === 'analytics'
                      ? analytics
                      : marketing;

              const onToggle = (val: boolean) => {
                if (cat.id === 'functional') setFunctional(val);
                if (cat.id === 'analytics') setAnalytics(val);
                if (cat.id === 'marketing') setMarketing(val);
              };

              return (
                <div
                  key={cat.id}
                  className="rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] overflow-hidden transition-colors"
                >
                  <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-sm font-semibold text-[var(--awzan-ink)]">
                          {cat.title[locale]}
                        </h3>
                        <span
                          className={`text-[11px] font-medium ${
                            cat.locked
                              ? 'text-[var(--awzan-gold-text)]'
                              : isChecked
                                ? 'text-[var(--awzan-gold-text)]'
                                : 'text-[var(--awzan-ink-muted)]'
                          }`}
                        >
                          {cat.locked
                            ? locale === 'ar'
                              ? 'نشط دائماً'
                              : 'Always Active'
                            : isChecked
                              ? locale === 'ar'
                                ? 'مفعّل'
                                : 'Active'
                              : locale === 'ar'
                                ? 'معطّل'
                                : 'Inactive'}
                        </span>
                      </div>

                      <p className="text-xs text-[var(--awzan-ink-secondary)] leading-relaxed">
                        {cat.description[locale]}
                      </p>

                      <button
                        type="button"
                        onClick={() => setExpandedCat(isExpanded ? null : cat.id)}
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-1.5 pt-1 text-xs font-medium text-[var(--awzan-gold-text)] hover:underline"
                      >
                        <span>
                          {locale === 'ar'
                            ? `تفاصيل المفاتيح (${cat.entries.length})`
                            : `Storage Details (${cat.entries.length})`}
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <div className="flex items-center sm:pt-0.5 shrink-0">
                      <Switch
                        checked={isChecked}
                        disabled={cat.locked}
                        onChange={onToggle}
                        ariaLabel={cat.title[locale]}
                      />
                    </div>
                  </div>

                  {/* Expandable Cookie & Storage Ledger */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={LUXURY_SPRING}
                        className="overflow-hidden border-t border-[var(--awzan-border)] bg-[var(--awzan-bg)]"
                      >
                        <div className="p-4 overflow-x-auto awzan-inner-scroll">
                          <table className="w-full text-xs text-start border-collapse min-w-[540px]">
                            <thead>
                              <tr className="border-b border-[var(--awzan-border)] text-[11px] font-semibold text-[var(--awzan-ink-muted)]">
                                <th className="pb-2 pe-4 text-start">{locale === 'ar' ? 'المفتاح' : 'Key'}</th>
                                <th className="pb-2 pe-4 text-start">{locale === 'ar' ? 'المزود' : 'Provider'}</th>
                                <th className="pb-2 pe-4 text-start">{locale === 'ar' ? 'النوع' : 'Storage'}</th>
                                <th className="pb-2 pe-4 text-start">{locale === 'ar' ? 'المدة' : 'Retention'}</th>
                                <th className="pb-2 text-start">{locale === 'ar' ? 'الغرض' : 'Purpose'}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--awzan-border)]">
                              {cat.entries.map((entry) => (
                                <tr key={entry.key} className="align-top">
                                  <td className="py-2.5 pe-4 font-mono-data text-[11px] text-[var(--awzan-ink)]" dir="ltr">
                                    {entry.key}
                                  </td>
                                  <td className="py-2.5 pe-4 text-[var(--awzan-ink-secondary)] whitespace-nowrap">
                                    {entry.provider}
                                  </td>
                                  <td className="py-2.5 pe-4 text-[var(--awzan-ink-muted)] whitespace-nowrap">
                                    {entry.type}
                                  </td>
                                  <td className="py-2.5 pe-4 text-[var(--awzan-ink-secondary)] whitespace-nowrap">
                                    {entry.retention[locale]}
                                  </td>
                                  <td className="py-2.5 text-[var(--awzan-ink-secondary)] leading-relaxed">
                                    {entry.purpose[locale]}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Action Footer */}
          <div className="pt-4 border-t border-[var(--awzan-border)] flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={handleEssentialOnly}
            >
              {locale === 'ar' ? 'قبول الأساسية فقط' : 'Essential Only'}
            </Button>

            <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handleSaveCustom}
              >
                {locale === 'ar' ? 'حفظ التفضيلات المخصصة' : 'Save Preferences'}
              </Button>
              <Button
                type="button"
                variant="gold"
                size="md"
                onClick={handleAcceptAll}
              >
                {locale === 'ar' ? 'قبول الكل' : 'Accept All'}
              </Button>
            </div>
          </div>
        </div>
      </ModalDialog>
    </>
  );
}
