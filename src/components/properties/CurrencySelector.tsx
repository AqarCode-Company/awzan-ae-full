import { Coins } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { CURRENCY_META } from '../../i18n/translations';
import type { CurrencyCode } from '../../types/awzan';
import { SegmentedControl, SelectDropdown, useToast } from '../ui';

interface CurrencySelectorProps {
  variant?: 'dropdown' | 'segmented';
  className?: string;
}

const CURRENCY_ORDER: CurrencyCode[] = ['AED', 'USD', 'EUR', 'GBP'];

export function CurrencySelector({
  variant = 'dropdown',
  className = '',
}: CurrencySelectorProps) {
  const { locale, currency, setCurrency } = usePlatform();
  const { toast } = useToast();

  const handleCurrencyChange = (next: CurrencyCode) => {
    if (next === currency) return;
    setCurrency(next);
    toast.info(
      locale === 'ar'
        ? `تم تحويل عرض الأسعار إلى ${CURRENCY_META[next].labelAr}`
        : `Currency switched to ${CURRENCY_META[next].labelEn}`,
      {
        description:
          next === 'AED'
            ? undefined
            : locale === 'ar'
              ? 'تُعرض الأسعار وفق أسعار صرف استرشادية من الدرهم.'
              : 'Displayed prices use indicative exchange rates from AED.',
        duration: 3000,
      }
    );
  };

  if (variant === 'segmented') {
    return (
      <SegmentedControl<CurrencyCode>
        ariaLabel={locale === 'ar' ? 'اختيار العملة' : 'Display currency'}
        value={currency}
        onChange={handleCurrencyChange}
        options={CURRENCY_ORDER.map((code) => ({
          value: code,
          label: code,
        }))}
      />
    );
  }

  return (
    <div className={`w-36 sm:w-40 ${className}`}>
      <SelectDropdown
        size="sm"
        surface="surface"
        ariaLabel={locale === 'ar' ? 'اختيار العملة' : 'Display currency'}
        icon={<Coins className="w-3.5 h-3.5 text-[#C5A939]" aria-hidden="true" />}
        value={currency}
        onChange={(val) => handleCurrencyChange(val as CurrencyCode)}
        options={CURRENCY_ORDER.map((code) => ({
          value: code,
          label: locale === 'ar' ? CURRENCY_META[code].labelAr : CURRENCY_META[code].labelEn,
        }))}
      />
    </div>
  );
}
