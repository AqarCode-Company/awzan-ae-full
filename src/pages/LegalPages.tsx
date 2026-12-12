import { PageHeader } from '../components/common/PageHeader';
import { SeoHead } from '../components/common/SeoHead';
import { EditorialReveal } from '../components/motion/MotionPrimitives';
import { usePlatform } from '../context/PlatformContext';
import { VERIFIED_CONTACT } from '../data/awzanData';

export function PrivacyPage() {
  const { locale, t } = usePlatform();

  return (
    <div>
      <SeoHead title={t.footer.privacy} description={t.footer.intro} />
      <PageHeader title={t.footer.privacy} breadcrumbs={[{ label: t.footer.privacy }]} />
      <EditorialReveal className="mx-auto max-w-[900px] px-4 sm:px-8 py-12 space-y-6 text-sm sm:text-base text-[var(--awzan-ink-secondary)] leading-relaxed">
        {locale === 'ar' ? (
          <>
            <p>
              تلتزم أوزان للعقارات بحماية خصوصية بيانات العملاء والمستفسرين عبر منصتها الرقمية. يتم جمع البيانات المقدمة عبر نماذج التواصل (الاسم، البريد الإلكتروني، رقم الهاتف، وتفاصيل الطلب العقاري) حصراً لغرض الرد على استفساراتكم وتقديم الاستشارات العقارية المطلوبة.
            </p>
            <p>
              لا تقوم أوزان للعقارات ببيع أو مشاركة بيانات العملاء الشخصية مع أطراف خارجية غير مرتبطة بتنفيذ الخدمة المطلوبة. كما يتم حفظ تفضيلات اللغة والمظهر وقائمة المحفوظات محلياً في متصفح المستخدم لتحسين تجربة التصفح.
            </p>
            <p>
              لأي استفسارات تتعلق بالخصوصية أو طلب حذف البيانات، يرجى التواصل عبر البريد الإلكتروني: {VERIFIED_CONTACT.email}.
            </p>
          </>
        ) : (
          <>
            <p>
              AWZAN Real Estate respects client confidentiality and processes inquiry details (full name, email address, phone number, preferred community, and property requirements) solely to respond to property consultation requests in the United Arab Emirates.
            </p>
            <p>
              Client contact records submitted through our inquiry forms are never sold to third-party brokers or marketing lists. Language preference, theme mode, saved properties, and comparison selections are stored locally in your browser.
            </p>
            <p>
              For data inquiries or removal requests, contact our Abu Dhabi office at {VERIFIED_CONTACT.email} or {VERIFIED_CONTACT.phoneDisplay}.
            </p>
          </>
        )}
      </EditorialReveal>
    </div>
  );
}

export function TermsPage() {
  const { locale, t } = usePlatform();

  return (
    <div>
      <SeoHead title={t.footer.terms} description={t.footer.intro} />
      <PageHeader title={t.footer.terms} breadcrumbs={[{ label: t.footer.terms }]} />
      <EditorialReveal className="mx-auto max-w-[900px] px-4 sm:px-8 py-12 space-y-6 text-sm sm:text-base text-[var(--awzan-ink-secondary)] leading-relaxed">
        {locale === 'ar' ? (
          <>
            <p>
              تخضع استخدامات منصة أوزان للعقارات للقوانين والأنظمة العقارية المعمول بها في دولة الإمارات العربية المتحدة. المعلومات والنماذج الاسترشادية المعروضة على الموقع تهدف إلى العرض التوضيحي ومساعدة العملاء في استكشاف المناطق والخدمات.
            </p>
            <p>
              الأسعار الفعلية وتوافر الوحدات وخطط السداد تخضع للتحقق المباشر مع المالك أو المطور العقاري وقت تقديم الطلب الرسمي. يرجى التواصل مع مستشاري أوزان للحصول على عروض الأسعار المعتمدة والمستندات الرسمية.
            </p>
          </>
        ) : (
          <>
            <p>
              Use of the AWZAN Real Estate digital platform is governed by applicable laws and real estate regulations of the United Arab Emirates. Sample portfolio records displayed on this platform serve as illustrative showcases mapped to UAE communities and are explicitly labeled as sample entries.
            </p>
            <p>
              Live property pricing, unit availability, payment schedules, and handover dates are confirmed directly with property owners or authorized developers prior to formal reservation or contract execution.
            </p>
          </>
        )}
      </EditorialReveal>
    </div>
  );
}
