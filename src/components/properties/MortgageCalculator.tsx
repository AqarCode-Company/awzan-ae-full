import {
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  Calculator,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlatform } from '../../context/PlatformContext';
import {
  CURRENCY_META,
  convertFromAED,
  convertToAED,
  formatCurrency,
  formatCurrencyAED,
  formatNumber,
} from '../../i18n/translations';
import { LUXURY_SPRING } from '../motion/MotionPrimitives';
import { Button, RangeSlider, TextInput } from '../ui';

interface MortgageCalculatorProps {
  propertyPrice: number;
  transactionType: 'buy' | 'rent' | 'off-plan';
  propertyTitle?: string;
  areaSqFt?: number;
}

type CalculatorMode = 'mortgage' | 'roi';
type AcquisitionStrategy = 'financed' | 'cash';

interface YearlyProjectionPoint {
  year: number;
  cumulativeNetCashflowAED: number;
  principalPaidDownAED: number;
  appreciationGainAED: number;
  remainingLoanAED: number;
  propertyValueAED: number;
  netProfitAED: number;
  totalRoiPct: number;
}

function calculateRemainingLoanBalance(
  principalAED: number,
  monthlyRate: number,
  totalMonths: number,
  elapsedMonths: number
): number {
  if (principalAED <= 0 || elapsedMonths >= totalMonths) return 0;
  if (elapsedMonths <= 0) return principalAED;
  if (monthlyRate === 0) {
    return Math.max(0, principalAED * (1 - elapsedMonths / totalMonths));
  }
  const factorTotal = Math.pow(1 + monthlyRate, totalMonths);
  const factorElapsed = Math.pow(1 + monthlyRate, elapsedMonths);
  const balance = (principalAED * (factorTotal - factorElapsed)) / (factorTotal - 1);
  return Math.max(0, balance);
}

export function MortgageCalculator({
  propertyPrice,
  transactionType,
  areaSqFt,
}: MortgageCalculatorProps) {
  const { locale, currency, dir } = usePlatform();

  // For rental listings, derive an illustrative residential capital value (~7.1% gross yield)
  const defaultPurchasePriceAED =
    transactionType === 'rent'
      ? Math.round((propertyPrice * 14) / 10000) * 10000
      : propertyPrice;

  // Default annual gross rent (~6.8% gross yield for buy/off-plan, or exact annual rent for lease listings)
  const defaultAnnualRentAED =
    transactionType === 'rent'
      ? propertyPrice
      : Math.round((defaultPurchasePriceAED * 0.068) / 1000) * 1000;

  const [mode, setMode] = useState<CalculatorMode>('mortgage');
  const [strategy, setStrategy] = useState<AcquisitionStrategy>('financed');

  // Shared Mortgage & Acquisition Inputs
  const [priceAED, setPriceAED] = useState<number>(defaultPurchasePriceAED);
  const [downPaymentPct, setDownPaymentPct] = useState<number>(20);
  const [interestRate, setInterestRate] = useState<number>(4.49);
  const [loanYears, setLoanYears] = useState<number>(25);
  const [closingCostPct, setClosingCostPct] = useState<number>(6);

  // Investment ROI Inputs
  const [annualRentAED, setAnnualRentAED] = useState<number>(defaultAnnualRentAED);
  const [expenseRatioPct, setExpenseRatioPct] = useState<number>(15);
  const [appreciationPct, setAppreciationPct] = useState<number>(4.5);
  const [holdingYears, setHoldingYears] = useState<number>(5);
  const [inspectedYear, setInspectedYear] = useState<number | null>(null);

  const isModified =
    Math.abs(priceAED - defaultPurchasePriceAED) > 1000 ||
    downPaymentPct !== 20 ||
    interestRate !== 4.49 ||
    loanYears !== 25 ||
    closingCostPct !== 6 ||
    Math.abs(annualRentAED - defaultAnnualRentAED) > 500 ||
    expenseRatioPct !== 15 ||
    appreciationPct !== 4.5 ||
    holdingYears !== 5;

  const handleReset = () => {
    setPriceAED(defaultPurchasePriceAED);
    setDownPaymentPct(20);
    setInterestRate(4.49);
    setLoanYears(25);
    setClosingCostPct(6);
    setAnnualRentAED(defaultAnnualRentAED);
    setExpenseRatioPct(15);
    setAppreciationPct(4.5);
    setHoldingYears(5);
    setInspectedYear(null);
  };

  const displayedPriceInput = Math.round(convertFromAED(priceAED, currency));
  const displayedRentInput = Math.round(convertFromAED(annualRentAED, currency));

  const mortgage = useMemo(() => {
    const safePriceAED = Math.max(0, Number.isFinite(priceAED) ? priceAED : 0);
    const safePct = Math.min(90, Math.max(5, Number.isFinite(downPaymentPct) ? downPaymentPct : 20));
    const safeRate = Math.min(15, Math.max(0, Number.isFinite(interestRate) ? interestRate : 0));
    const safeYears = Math.min(30, Math.max(1, Number.isFinite(loanYears) ? loanYears : 25));
    const safeClosingPct = Math.min(12, Math.max(0, Number.isFinite(closingCostPct) ? closingCostPct : 6));

    const downPaymentAmountAED = safePriceAED * (safePct / 100);
    const closingCostsAED = safePriceAED * (safeClosingPct / 100);
    const loanPrincipalAED = Math.max(0, safePriceAED - downPaymentAmountAED);
    const totalMonths = safeYears * 12;
    const monthlyRate = safeRate / 100 / 12;

    let monthlyPaymentAED = 0;
    if (loanPrincipalAED > 0 && totalMonths > 0) {
      if (monthlyRate === 0) {
        monthlyPaymentAED = loanPrincipalAED / totalMonths;
      } else {
        const factor = Math.pow(1 + monthlyRate, totalMonths);
        monthlyPaymentAED = (loanPrincipalAED * (monthlyRate * factor)) / (factor - 1);
      }
    }

    const totalRepaymentAED = monthlyPaymentAED * totalMonths;
    const totalInterestAED = Math.max(0, totalRepaymentAED - loanPrincipalAED);
    const principalShare = totalRepaymentAED > 0 ? loanPrincipalAED / totalRepaymentAED : 1;
    const interestShare = totalRepaymentAED > 0 ? totalInterestAED / totalRepaymentAED : 0;
    const totalUpfrontCashAED = downPaymentAmountAED + closingCostsAED;

    const milestoneYears = Array.from(new Set([1, Math.min(5, safeYears), safeYears]));
    const milestones = milestoneYears.map((yr) => {
      const remaining = calculateRemainingLoanBalance(
        loanPrincipalAED,
        monthlyRate,
        totalMonths,
        yr * 12
      );
      const equityPct = safePriceAED > 0 ? ((safePriceAED - remaining) / safePriceAED) * 100 : 100;
      return {
        year: yr,
        remainingAED: remaining,
        equityPct,
      };
    });

    return {
      safePriceAED,
      safeYears,
      totalMonths,
      monthlyRate,
      downPaymentAmountAED,
      closingCostsAED,
      totalUpfrontCashAED,
      loanPrincipalAED,
      monthlyPaymentAED,
      totalInterestAED,
      totalRepaymentAED,
      principalShare,
      interestShare,
      milestones,
    };
  }, [priceAED, downPaymentPct, interestRate, loanYears, closingCostPct]);

  const roi = useMemo(() => {
    const safePriceAED = mortgage.safePriceAED;
    const safeRentAED = Math.max(0, Number.isFinite(annualRentAED) ? annualRentAED : 0);
    const safeExpensePct = Math.min(50, Math.max(0, expenseRatioPct));
    const safeAppPct = Math.min(15, Math.max(0, appreciationPct));
    const safeHoldYears = Math.min(15, Math.max(1, Math.round(holdingYears)));

    const isFinanced = strategy === 'financed';
    const annualExpensesAED = safeRentAED * (safeExpensePct / 100);
    const annualNoiAED = safeRentAED - annualExpensesAED;
    const annualDebtServiceAED = isFinanced ? mortgage.monthlyPaymentAED * 12 : 0;
    const annualNetCashflowAED = annualNoiAED - annualDebtServiceAED;
    const monthlyNetCashflowAED = annualNetCashflowAED / 12;

    const grossYieldPct = safePriceAED > 0 ? (safeRentAED / safePriceAED) * 100 : 0;
    const netYieldPct = safePriceAED > 0 ? (annualNoiAED / safePriceAED) * 100 : 0;

    const initialCashInvestedAED = isFinanced
      ? mortgage.totalUpfrontCashAED
      : safePriceAED + mortgage.closingCostsAED;

    const cashOnCashPct =
      initialCashInvestedAED > 0 ? (annualNetCashflowAED / initialCashInvestedAED) * 100 : 0;

    const yearlyProjection: YearlyProjectionPoint[] = [];
    let cumulativeCashflow = 0;

    for (let yr = 1; yr <= safeHoldYears; yr++) {
      const yearDebt =
        isFinanced && yr <= mortgage.safeYears ? mortgage.monthlyPaymentAED * 12 : 0;
      cumulativeCashflow += annualNoiAED - yearDebt;

      const remainingLoan = isFinanced
        ? calculateRemainingLoanBalance(
            mortgage.loanPrincipalAED,
            mortgage.monthlyRate,
            mortgage.totalMonths,
            yr * 12
          )
        : 0;

      const principalPaidDown = isFinanced
        ? Math.max(0, mortgage.loanPrincipalAED - remainingLoan)
        : 0;

      const propertyValueAtYear = safePriceAED * Math.pow(1 + safeAppPct / 100, yr);
      const appreciationGain = Math.max(0, propertyValueAtYear - safePriceAED);

      const netProfit =
        cumulativeCashflow + principalPaidDown + appreciationGain - mortgage.closingCostsAED;
      const totalRoiPct =
        initialCashInvestedAED > 0 ? (netProfit / initialCashInvestedAED) * 100 : 0;

      yearlyProjection.push({
        year: yr,
        cumulativeNetCashflowAED: cumulativeCashflow,
        principalPaidDownAED: principalPaidDown,
        appreciationGainAED: appreciationGain,
        remainingLoanAED: remainingLoan,
        propertyValueAED: propertyValueAtYear,
        netProfitAED: netProfit,
        totalRoiPct,
      });
    }

    const finalYear = yearlyProjection[yearlyProjection.length - 1];
    const endMultiple =
      initialCashInvestedAED > 0 && finalYear
        ? Math.max(0.01, (initialCashInvestedAED + finalYear.netProfitAED) / initialCashInvestedAED)
        : 1;
    const annualizedRoiPct = (Math.pow(endMultiple, 1 / safeHoldYears) - 1) * 100;

    const maxPositiveStack = Math.max(
      1,
      ...yearlyProjection.map(
        (p) =>
          Math.max(0, p.cumulativeNetCashflowAED) +
          p.principalPaidDownAED +
          p.appreciationGainAED
      )
    );

    const rentPerSqFt = areaSqFt && areaSqFt > 0 ? safeRentAED / areaSqFt : null;

    return {
      safeRentAED,
      annualExpensesAED,
      annualNoiAED,
      annualDebtServiceAED,
      annualNetCashflowAED,
      monthlyNetCashflowAED,
      grossYieldPct,
      netYieldPct,
      cashOnCashPct,
      initialCashInvestedAED,
      yearlyProjection,
      finalYear,
      annualizedRoiPct,
      maxPositiveStack,
      rentPerSqFt,
      safeHoldYears,
    };
  }, [
    mortgage,
    strategy,
    annualRentAED,
    expenseRatioPct,
    appreciationPct,
    holdingYears,
    areaSqFt,
  ]);

  const activeProjection =
    roi.yearlyProjection.find((p) => p.year === inspectedYear) ?? roi.finalYear;

  const downPaymentPresets = [20, 25, 35, 50];
  const termPresets = [10, 15, 20, 25];
  const holdPresets = [3, 5, 7, 10];
  const currencyMeta = CURRENCY_META[currency];

  const rentSliderMinAED = Math.max(20000, Math.round((priceAED * 0.03) / 5000) * 5000);
  const rentSliderMaxAED = Math.max(
    rentSliderMinAED + 50000,
    Math.round((priceAED * 0.14) / 5000) * 5000
  );

  const copy =
    locale === 'ar'
      ? {
          eyebrow: 'التخطيط المالي والعوائد',
          heading: 'حاسبة التمويل العقاري وعائد الاستثمار',
          subtitle:
            transactionType === 'rent'
              ? 'أداة تفاعلية لتقدير الأقساط الشهرية وعائد الاستثمار بناءً على قيمة شراء استرشادية مقارنةً بالإيجار السنوي.'
              : 'احسب القسط الشهري وإجمالي التمويل، أو حلّل صافي العائد الإيجاري والتدفق النقدي ونمو حقوق الملكية.',
          tabMortgage: 'التمويل العقاري',
          tabRoi: 'عائد الاستثمار',
          reset: 'إعادة ضبط',
          propertyPriceLabel: `قيمة العقار (${currencyMeta.code})`,
          downPaymentLabel: 'الدفعة الأولى',
          interestRateLabel: 'معدل الفائدة السنوي (%)',
          loanTermLabel: 'مدة التمويل (سنوات)',
          closingCostsLabel: 'رسوم التسجيل والإغلاق التقديرية',
          yearsUnit: 'سنة',
          yearPrefix: 'السنة',
          monthlyPaymentLabel: 'القسط الشهري التقديري',
          perMonth: '/ شهرياً',
          loanAmountLabel: 'مبلغ التمويل (أصل القرض)',
          downPaymentAmountLabel: 'قيمة الدفعة الأولى',
          closingCostsAmountLabel: `رسوم الإغلاق (${formatNumber(closingCostPct, locale)}%)`,
          totalUpfrontLabel: 'إجمالي السيولة المطلوبة عند الشراء',
          totalInterestLabel: 'إجمالي الفائدة خلال المدة',
          totalCostLabel: 'إجمالي السداد الكلي',
          principalLabel: 'أصل التمويل',
          interestLabel: 'الفائدة التقديرية',
          equityMilestones: 'تطور الملكية وتقليص القرض',
          remainingLoan: 'المتبقي',
          equityOwned: 'ملكية',
          disclaimer:
            'الأرقام أعلاه تقديرية ولأغراض التخطيط المالي فقط، وتخضع لتقييم البنك وموافقات التمويل العقاري ورسوم التسجيل في دولة الإمارات.',
          mortgageServiceCta: 'استشارة خدمات التمويل العقاري',
          roiServiceCta: 'استشارة الاستثمار وإدارة المحافظ',
          fxNote: 'محوّل من الدرهم الإماراتي وفق أسعار صرف استرشادية.',
          strategyLabel: 'استراتيجية الشراء',
          strategyFinanced: 'بتمويل عقاري',
          strategyCash: 'شراء نقدي بالكامل',
          expectedRentLabel: `الإيجار السنوي المتوقع (${currencyMeta.code})`,
          grossYieldTag: 'العائد الإجمالي',
          operatingCostsLabel: 'رسوم الخدمات والتشغيل السنوية',
          appreciationLabel: 'النمو الرأسمالي السنوي المتوقع',
          holdingPeriodLabel: 'أفق الاحتفاظ بالاستثمار',
          netYieldLabel: 'صافي العائد الإيجاري',
          cashOnCashLabel: 'العائد على النقد المستثمر',
          monthlyCashflowLabel: 'صافي التدفق الشهري',
          cashflowSurplus: 'فائض نقدي',
          cashflowDeficit: 'عجز شهري',
          wealthProjectionTitle: 'تراكم الثروة التقديري خلال مدة الاحتفاظ',
          rentalCashflowLegend: 'صافي دخل الإيجار',
          equityPaydownLegend: 'سداد أصل القرض',
          appreciationLegend: 'الزيادة الرأسمالية',
          initialCashLabel: 'إجمالي النقد المستثمر',
          exitValueLabel: 'القيمة التقديرية عند التخارج',
          remainingDebtLabel: 'رصيد القرض المتبقي',
          totalProfitLabel: 'صافي الربح الإجمالي التقديري',
          annualizedRoiLabel: 'العائد السنوي المركب',
          totalRoiLabel: 'إجمالي العائد (ROI)',
        }
      : {
          eyebrow: 'Financing & Investment Analytics',
          heading: 'Interactive Mortgage & Investment ROI Calculator',
          subtitle:
            transactionType === 'rent'
              ? 'Model monthly financing repayments, net rental yield, and multi-year total return benchmarked against annual lease income.'
              : 'Estimate monthly mortgage repayments or project net rental yield, cash-on-cash return, and multi-year equity growth.',
          tabMortgage: 'Mortgage Plan',
          tabRoi: 'Investment ROI',
          reset: 'Reset',
          propertyPriceLabel: `Property Price (${currencyMeta.code})`,
          downPaymentLabel: 'Down Payment',
          interestRateLabel: 'Interest Rate (% p.a.)',
          loanTermLabel: 'Loan Term (Years)',
          closingCostsLabel: 'Est. Closing & DLD Fees',
          yearsUnit: 'yrs',
          yearPrefix: 'Yr',
          monthlyPaymentLabel: 'Estimated Monthly Payment',
          perMonth: '/ month',
          loanAmountLabel: 'Loan Principal',
          downPaymentAmountLabel: 'Down Payment Amount',
          closingCostsAmountLabel: `Closing Costs (${formatNumber(closingCostPct, locale)}%)`,
          totalUpfrontLabel: 'Total Cash Needed at Signing',
          totalInterestLabel: 'Total Interest Paid',
          totalCostLabel: 'Total Repayment',
          principalLabel: 'Principal',
          interestLabel: 'Interest',
          equityMilestones: 'Amortization & Equity Milestones',
          remainingLoan: 'Bal',
          equityOwned: 'Equity',
          disclaimer:
            'Figures are illustrative estimates for financial planning only and subject to UAE bank underwriting, service-charge schedules, and market conditions.',
          mortgageServiceCta: 'Explore Mortgage Advisory',
          roiServiceCta: 'Request Investment Advisory',
          fxNote: 'Converted from AED using indicative exchange rates.',
          strategyLabel: 'Acquisition Strategy',
          strategyFinanced: 'Financed (Mortgage)',
          strategyCash: 'All-Cash Purchase',
          expectedRentLabel: `Expected Annual Rent (${currencyMeta.code})`,
          grossYieldTag: 'Gross Yield',
          operatingCostsLabel: 'Annual Service & Operating Costs',
          appreciationLabel: 'Annual Capital Appreciation',
          holdingPeriodLabel: 'Holding Horizon',
          netYieldLabel: 'Net Rental Yield',
          cashOnCashLabel: 'Cash-on-Cash Return',
          monthlyCashflowLabel: 'Monthly Net Cashflow',
          cashflowSurplus: 'Positive Surplus',
          cashflowDeficit: 'Monthly Carry',
          wealthProjectionTitle: 'Projected Wealth & Equity Growth',
          rentalCashflowLegend: 'Net Rental Cashflow',
          equityPaydownLegend: 'Principal Paydown',
          appreciationLegend: 'Capital Appreciation',
          initialCashLabel: 'Total Cash Invested',
          exitValueLabel: 'Projected Exit Value',
          remainingDebtLabel: 'Remaining Mortgage',
          totalProfitLabel: 'Projected Net Profit',
          annualizedRoiLabel: 'Annualized CAGR',
          totalRoiLabel: 'Total ROI',
        };

  return (
    <section
      aria-labelledby="mortgage-calc-heading"
      className="pt-6 border-t border-[var(--awzan-border)] space-y-5"
    >
      {/* Header + Mode Tab Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--awzan-gold-text)]">
            {mode === 'mortgage' ? (
              <Calculator className="w-4 h-4" aria-hidden="true" />
            ) : (
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{copy.eyebrow}</span>
          </div>
          <h2 id="mortgage-calc-heading" className="text-xl font-semibold text-[var(--awzan-ink)]">
            {copy.heading}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--awzan-ink-secondary)] leading-relaxed">
            {copy.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isModified && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleReset}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />}
            >
              {copy.reset}
            </Button>
          )}

          {/* Segmented Mode Switcher */}
          <div
            role="tablist"
            aria-label={copy.heading}
            className="inline-flex items-center p-1 rounded-lg border border-[var(--awzan-border)] bg-[var(--awzan-surface)]"
          >
            {(
              [
                { id: 'mortgage' as const, label: copy.tabMortgage, Icon: Calculator },
                { id: 'roi' as const, label: copy.tabRoi, Icon: TrendingUp },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(id)}
                  className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors min-h-[36px] ${
                    active
                      ? 'text-[#111215]'
                      : 'text-[var(--awzan-ink-secondary)] hover:text-[var(--awzan-ink)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="calculator-mode-tab"
                      transition={LUXURY_SPRING}
                      className="absolute inset-0 rounded-md bg-[#C5A939]"
                      aria-hidden="true"
                    />
                  )}
                  <Icon className="relative z-10 w-3.5 h-3.5" aria-hidden="true" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Calculator Panel */}
      <div className="rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] p-5 sm:p-6">
        <AnimatePresence mode="wait">
          {mode === 'mortgage' ? (
            <motion.div
              key="mortgage-mode"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={LUXURY_SPRING}
              className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch"
            >
              {/* Mortgage Controls Column */}
              <div className="md:col-span-7 space-y-5">
                {/* Property Price */}
                <div className="space-y-1">
                  <TextInput
                    inputSize="sm"
                    type="number"
                    min={10000}
                    step={currency === 'AED' ? 50000 : 10000}
                    label={copy.propertyPriceLabel}
                    value={displayedPriceInput || ''}
                    onChange={(e) => {
                      const entered = Math.max(0, Number(e.target.value));
                      setPriceAED(convertToAED(entered, currency));
                    }}
                    className="tabular-nums font-medium"
                  />
                  {currency !== 'AED' && (
                    <div className="text-[11px] text-[var(--awzan-ink-muted)] tabular-nums">
                      {formatCurrencyAED(priceAED, locale)} · {copy.fxNote}
                    </div>
                  )}
                </div>

                {/* Down Payment */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <label
                      htmlFor="mortgage-down-payment"
                      className="font-medium text-[var(--awzan-ink-secondary)]"
                    >
                      {copy.downPaymentLabel}
                    </label>
                    <span className="font-semibold tabular-nums text-[var(--awzan-ink)]">
                      {formatNumber(downPaymentPct, locale)}% ·{' '}
                      {formatCurrency(mortgage.downPaymentAmountAED, locale, currency)}
                    </span>
                  </div>

                  <RangeSlider
                    id="mortgage-down-payment"
                    min={10}
                    max={80}
                    step={1}
                    value={downPaymentPct}
                    onChange={setDownPaymentPct}
                    ariaLabel={copy.downPaymentLabel}
                    minLabel={`${formatNumber(10, locale)}%`}
                    maxLabel={`${formatNumber(80, locale)}%`}
                  />

                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    {downPaymentPresets.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setDownPaymentPct(preset)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium tabular-nums border transition-colors ${
                          downPaymentPct === preset
                            ? 'border-[#C5A939] bg-[#C5A939]/14 text-[var(--awzan-gold-text)]'
                            : 'border-[var(--awzan-border)] bg-[var(--awzan-bg)] text-[var(--awzan-ink-secondary)] hover:border-[#C5A939]/60'
                        }`}
                      >
                        {formatNumber(preset, locale)}%
                      </button>
                    ))}
                  </div>
                </div>

                {/* Interest Rate */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <label
                      htmlFor="mortgage-interest-rate"
                      className="font-medium text-[var(--awzan-ink-secondary)]"
                    >
                      {copy.interestRateLabel}
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        aria-label={copy.interestRateLabel}
                        min={0}
                        max={15}
                        step={0.05}
                        value={interestRate}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          setInterestRate(Number.isNaN(val) ? 0 : Math.min(15, Math.max(0, val)));
                        }}
                        dir="ltr"
                        className="w-20 px-2.5 py-1 rounded-md border border-[var(--awzan-border)] bg-[var(--awzan-bg)] text-xs font-semibold tabular-nums text-end text-[var(--awzan-ink)] focus:outline-none focus:border-[#C5A939]"
                      />
                      <span className="text-[var(--awzan-ink-muted)] font-medium">%</span>
                    </div>
                  </div>

                  <RangeSlider
                    id="mortgage-interest-rate"
                    min={1.5}
                    max={10}
                    step={0.05}
                    value={interestRate}
                    onChange={setInterestRate}
                    ariaLabel={copy.interestRateLabel}
                    minLabel="1.5%"
                    maxLabel="10%"
                  />
                </div>

                {/* Loan Term */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <label
                      htmlFor="mortgage-loan-term"
                      className="font-medium text-[var(--awzan-ink-secondary)]"
                    >
                      {copy.loanTermLabel}
                    </label>
                    <span className="font-semibold tabular-nums text-[var(--awzan-ink)]">
                      {formatNumber(loanYears, locale)} {copy.yearsUnit}
                    </span>
                  </div>

                  <RangeSlider
                    id="mortgage-loan-term"
                    min={5}
                    max={25}
                    step={1}
                    value={loanYears}
                    onChange={setLoanYears}
                    ariaLabel={copy.loanTermLabel}
                    minLabel={`${formatNumber(5, locale)} ${copy.yearsUnit}`}
                    maxLabel={`${formatNumber(25, locale)} ${copy.yearsUnit}`}
                  />

                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    {termPresets.map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setLoanYears(yr)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium tabular-nums border transition-colors ${
                          loanYears === yr
                            ? 'border-[#C5A939] bg-[#C5A939]/14 text-[var(--awzan-gold-text)]'
                            : 'border-[var(--awzan-border)] bg-[var(--awzan-bg)] text-[var(--awzan-ink-secondary)] hover:border-[#C5A939]/60'
                        }`}
                      >
                        {formatNumber(yr, locale)} {copy.yearsUnit}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Est. Closing & Registration Fees */}
                <div className="space-y-2.5 pt-2 border-t border-[var(--awzan-border)]">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <label
                      htmlFor="mortgage-closing-costs"
                      className="font-medium text-[var(--awzan-ink-secondary)]"
                    >
                      {copy.closingCostsLabel}
                    </label>
                    <span className="font-semibold tabular-nums text-[var(--awzan-ink)]">
                      {formatNumber(closingCostPct, locale)}% ·{' '}
                      {formatCurrency(mortgage.closingCostsAED, locale, currency)}
                    </span>
                  </div>

                  <RangeSlider
                    id="mortgage-closing-costs"
                    min={0}
                    max={10}
                    step={0.5}
                    value={closingCostPct}
                    onChange={setClosingCostPct}
                    ariaLabel={copy.closingCostsLabel}
                    minLabel="0%"
                    maxLabel="10%"
                  />
                </div>
              </div>

              {/* Mortgage Summary Output Column */}
              <div className="md:col-span-5 h-full rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-bg)] p-5 flex flex-col justify-between gap-5">
                <div className="space-y-5">
                  <div className="space-y-1 pb-4 border-b border-[var(--awzan-border)]">
                    <div className="text-xs font-medium text-[var(--awzan-ink-muted)]">
                      {copy.monthlyPaymentLabel}
                    </div>
                    <div className="flex flex-wrap items-baseline gap-1.5">
                      <span className="text-2xl sm:text-3xl font-bold tabular-nums text-[var(--awzan-ink)]">
                        {formatCurrency(mortgage.monthlyPaymentAED, locale, currency)}
                      </span>
                      <span className="text-xs text-[var(--awzan-ink-muted)]">{copy.perMonth}</span>
                    </div>
                  </div>

                  {/* Principal vs Interest Breakdown Bar */}
                  <div className="space-y-2">
                    <div className="h-2.5 w-full rounded-full overflow-hidden bg-[var(--awzan-border)] flex">
                      <motion.div
                        initial={false}
                        animate={{ scaleX: mortgage.principalShare }}
                        transition={LUXURY_SPRING}
                        className={`h-full w-full bg-[#C5A939] ${
                          dir === 'rtl' ? 'origin-right' : 'origin-left'
                        }`}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-[var(--awzan-ink-secondary)] tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#C5A939]" aria-hidden="true" />
                        {copy.principalLabel} ({Math.round(mortgage.principalShare * 100)}%)
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full bg-[var(--awzan-border-strong)]"
                          aria-hidden="true"
                        />
                        {copy.interestLabel} ({Math.round(mortgage.interestShare * 100)}%)
                      </span>
                    </div>
                  </div>

                  {/* Detailed Breakdown */}
                  <dl className="space-y-2.5 text-xs pt-3 border-t border-[var(--awzan-border)]">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[var(--awzan-ink-muted)]">{copy.loanAmountLabel}</dt>
                      <dd className="font-semibold tabular-nums text-[var(--awzan-ink)]">
                        {formatCurrency(mortgage.loanPrincipalAED, locale, currency)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[var(--awzan-ink-muted)]">{copy.downPaymentAmountLabel}</dt>
                      <dd className="font-semibold tabular-nums text-[var(--awzan-ink)]">
                        {formatCurrency(mortgage.downPaymentAmountAED, locale, currency)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[var(--awzan-ink-muted)]">{copy.closingCostsAmountLabel}</dt>
                      <dd className="font-semibold tabular-nums text-[var(--awzan-ink)]">
                        {formatCurrency(mortgage.closingCostsAED, locale, currency)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[var(--awzan-ink-muted)]">{copy.totalUpfrontLabel}</dt>
                      <dd className="font-semibold tabular-nums text-[var(--awzan-ink)]">
                        {formatCurrency(mortgage.totalUpfrontCashAED, locale, currency)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[var(--awzan-ink-muted)]">{copy.totalInterestLabel}</dt>
                      <dd className="font-semibold tabular-nums text-[var(--awzan-gold-text)]">
                        {formatCurrency(mortgage.totalInterestAED, locale, currency)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--awzan-border)]">
                      <dt className="font-medium text-[var(--awzan-ink)]">{copy.totalCostLabel}</dt>
                      <dd className="font-bold tabular-nums text-[var(--awzan-ink)]">
                        {formatCurrency(mortgage.totalRepaymentAED, locale, currency)}
                      </dd>
                    </div>
                  </dl>

                  {/* Amortization Equity Milestones */}
                  <div className="pt-3 border-t border-[var(--awzan-border)] space-y-2">
                    <div className="text-[11px] font-medium text-[var(--awzan-ink-muted)]">
                      {copy.equityMilestones}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {mortgage.milestones.map((m) => (
                        <div
                          key={m.year}
                          className="p-2.5 rounded-lg border border-[var(--awzan-border)] bg-[var(--awzan-surface)] space-y-0.5"
                        >
                          <div className="text-[11px] text-[var(--awzan-ink-muted)] tabular-nums">
                            {copy.yearPrefix} {formatNumber(m.year, locale)}
                          </div>
                          <div className="text-xs font-bold tabular-nums text-[var(--awzan-gold-text)]">
                            {formatNumber(Math.round(m.equityPct), locale)}% {copy.equityOwned}
                          </div>
                          <div className="text-[10px] text-[var(--awzan-ink-secondary)] tabular-nums truncate">
                            {copy.remainingLoan}:{' '}
                            {formatCurrency(m.remainingAED, locale, currency)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-[11px] text-[var(--awzan-ink-muted)] leading-relaxed">
                    {copy.disclaimer}
                  </p>
                  <Link
                    to="/services/mortgage-and-commercial"
                    className="inline-flex items-center justify-center w-full px-4 py-2.5 rounded-md text-xs font-semibold border border-[var(--awzan-border)] bg-[var(--awzan-surface)] text-[var(--awzan-ink)] hover:border-[#C5A939] transition-colors min-h-[40px]"
                  >
                    {copy.mortgageServiceCta}
                  </Link>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="roi-mode"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={LUXURY_SPRING}
              className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch"
            >
              {/* ROI Controls Column */}
              <div className="md:col-span-6 space-y-5">
                {/* Acquisition Strategy Toggle */}
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[var(--awzan-ink-secondary)]">
                    {copy.strategyLabel}
                  </div>
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-lg border border-[var(--awzan-border)] bg-[var(--awzan-bg)]">
                    {(
                      [
                        { id: 'financed' as const, label: copy.strategyFinanced, Icon: Calculator },
                        { id: 'cash' as const, label: copy.strategyCash, Icon: Building2 },
                      ] as const
                    ).map(({ id, label, Icon }) => {
                      const active = strategy === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setStrategy(id)}
                          aria-pressed={active}
                          className={`relative inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold whitespace-nowrap transition-colors min-h-[38px] ${
                            active
                              ? 'bg-[var(--awzan-surface)] text-[var(--awzan-ink)] border border-[#C5A939]/60 shadow-xs'
                              : 'text-[var(--awzan-ink-secondary)] hover:text-[var(--awzan-ink)] border border-transparent'
                          }`}
                        >
                          <Icon
                            className={`w-3.5 h-3.5 ${active ? 'text-[#C5A939]' : ''}`}
                            aria-hidden="true"
                          />
                          <span className="truncate">{label}</span>
                        </button>
                      );
                    })}
                  </div>
                  {strategy === 'financed' && (
                    <p className="text-[11px] text-[var(--awzan-ink-muted)] tabular-nums">
                      {formatNumber(downPaymentPct, locale)}% {copy.downPaymentLabel} ·{' '}
                      {formatNumber(interestRate, locale)}% ·{' '}
                      {formatNumber(loanYears, locale)} {copy.yearsUnit}
                    </p>
                  )}
                </div>

                {/* Expected Annual Gross Rent */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <label
                      htmlFor="roi-annual-rent"
                      className="font-medium text-[var(--awzan-ink-secondary)]"
                    >
                      {copy.expectedRentLabel}
                    </label>
                    <span className="font-semibold tabular-nums text-[var(--awzan-gold-text)]">
                      {copy.grossYieldTag}: {roi.grossYieldPct.toFixed(2)}%
                    </span>
                  </div>

                  <TextInput
                    inputSize="sm"
                    type="number"
                    min={1000}
                    step={currency === 'AED' ? 5000 : 1000}
                    aria-label={copy.expectedRentLabel}
                    value={displayedRentInput || ''}
                    onChange={(e) => {
                      const entered = Math.max(0, Number(e.target.value));
                      setAnnualRentAED(convertToAED(entered, currency));
                    }}
                    className="tabular-nums font-medium"
                  />

                  <RangeSlider
                    id="roi-annual-rent"
                    min={rentSliderMinAED}
                    max={rentSliderMaxAED}
                    step={5000}
                    value={Math.min(rentSliderMaxAED, Math.max(rentSliderMinAED, annualRentAED))}
                    onChange={setAnnualRentAED}
                    ariaLabel={copy.expectedRentLabel}
                    minLabel={formatCurrency(rentSliderMinAED, locale, currency)}
                    maxLabel={formatCurrency(rentSliderMaxAED, locale, currency)}
                  />
                </div>

                {/* Operating & Service Charges */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <label
                      htmlFor="roi-expense-ratio"
                      className="font-medium text-[var(--awzan-ink-secondary)]"
                    >
                      {copy.operatingCostsLabel}
                    </label>
                    <span className="font-semibold tabular-nums text-[var(--awzan-ink)]">
                      {formatNumber(expenseRatioPct, locale)}% ·{' '}
                      {formatCurrency(roi.annualExpensesAED, locale, currency)}
                    </span>
                  </div>

                  <RangeSlider
                    id="roi-expense-ratio"
                    min={0}
                    max={35}
                    step={1}
                    value={expenseRatioPct}
                    onChange={setExpenseRatioPct}
                    ariaLabel={copy.operatingCostsLabel}
                    minLabel="0%"
                    maxLabel="35%"
                  />
                </div>

                {/* Expected Capital Appreciation */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <label
                      htmlFor="roi-appreciation"
                      className="font-medium text-[var(--awzan-ink-secondary)]"
                    >
                      {copy.appreciationLabel}
                    </label>
                    <span className="font-semibold tabular-nums text-[var(--awzan-ink)]">
                      +{appreciationPct.toFixed(1)}% / {copy.yearsUnit}
                    </span>
                  </div>

                  <RangeSlider
                    id="roi-appreciation"
                    min={0}
                    max={10}
                    step={0.5}
                    value={appreciationPct}
                    onChange={setAppreciationPct}
                    ariaLabel={copy.appreciationLabel}
                    minLabel="0%"
                    maxLabel="10%"
                  />
                </div>

                {/* Holding Period */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <label
                      htmlFor="roi-holding-years"
                      className="font-medium text-[var(--awzan-ink-secondary)]"
                    >
                      {copy.holdingPeriodLabel}
                    </label>
                    <span className="font-semibold tabular-nums text-[var(--awzan-ink)]">
                      {formatNumber(holdingYears, locale)} {copy.yearsUnit}
                    </span>
                  </div>

                  <RangeSlider
                    id="roi-holding-years"
                    min={1}
                    max={15}
                    step={1}
                    value={holdingYears}
                    onChange={(yr) => {
                      setHoldingYears(yr);
                      setInspectedYear(null);
                    }}
                    ariaLabel={copy.holdingPeriodLabel}
                    minLabel={`1 ${copy.yearsUnit}`}
                    maxLabel={`15 ${copy.yearsUnit}`}
                  />

                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    {holdPresets.map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => {
                          setHoldingYears(yr);
                          setInspectedYear(null);
                        }}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium tabular-nums border transition-colors ${
                          holdingYears === yr
                            ? 'border-[#C5A939] bg-[#C5A939]/14 text-[var(--awzan-gold-text)]'
                            : 'border-[var(--awzan-border)] bg-[var(--awzan-bg)] text-[var(--awzan-ink-secondary)] hover:border-[#C5A939]/60'
                        }`}
                      >
                        {formatNumber(yr, locale)} {copy.yearsUnit}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* ROI Analytics Output Column */}
              <div className="md:col-span-6 h-full rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-bg)] p-5 flex flex-col justify-between gap-5">
                <div className="space-y-5">
                  {/* Primary Yield & Cashflow KPI Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-[var(--awzan-border)]">
                    <div className="space-y-1">
                      <div className="text-[11px] font-medium text-[var(--awzan-ink-muted)]">
                        {copy.netYieldLabel}
                      </div>
                      <div className="text-xl sm:text-2xl font-bold tabular-nums text-[var(--awzan-ink)]">
                        {roi.netYieldPct.toFixed(2)}%
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-[11px] font-medium text-[var(--awzan-ink-muted)]">
                        {copy.cashOnCashLabel}
                      </div>
                      <div
                        className={`text-xl sm:text-2xl font-bold tabular-nums ${
                          roi.cashOnCashPct >= 0
                            ? 'text-[var(--awzan-gold-text)]'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {roi.cashOnCashPct >= 0 ? '+' : ''}
                        {roi.cashOnCashPct.toFixed(2)}%
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-[11px] font-medium text-[var(--awzan-ink-muted)]">
                        {copy.monthlyCashflowLabel}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {roi.monthlyNetCashflowAED >= 0 ? (
                          <ArrowUpRight
                            className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                            aria-hidden="true"
                          />
                        ) : (
                          <ArrowDownRight
                            className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400"
                            aria-hidden="true"
                          />
                        )}
                        <span className="text-base sm:text-lg font-bold tabular-nums text-[var(--awzan-ink)] truncate">
                          {formatCurrency(Math.abs(roi.monthlyNetCashflowAED), locale, currency)}
                        </span>
                      </div>
                      <div
                        className={`text-[11px] font-medium ${
                          roi.monthlyNetCashflowAED >= 0
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {roi.monthlyNetCashflowAED >= 0
                          ? copy.cashflowSurplus
                          : copy.cashflowDeficit}
                      </div>
                    </div>
                  </div>

                  {/* Interactive Multi-Year Wealth Projection Bar Chart */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--awzan-ink)]">
                        {copy.wealthProjectionTitle}
                      </span>
                      {activeProjection && (
                        <span className="text-xs font-semibold tabular-nums text-[var(--awzan-gold-text)]">
                          {copy.yearPrefix} {formatNumber(activeProjection.year, locale)}:{' '}
                          {activeProjection.netProfitAED >= 0 ? '+' : '−'}
                          {formatCurrency(Math.abs(activeProjection.netProfitAED), locale, currency)}{' '}
                          ({activeProjection.totalRoiPct >= 0 ? '+' : ''}
                          {activeProjection.totalRoiPct.toFixed(1)}%)
                        </span>
                      )}
                    </div>

                    {/* Interactive Bar Columns */}
                    <div
                      className="h-36 flex items-end gap-1.5 pt-2 pb-1 px-2 rounded-lg border border-[var(--awzan-border)] bg-[var(--awzan-surface)]"
                      role="group"
                      aria-label={copy.wealthProjectionTitle}
                    >
                      {roi.yearlyProjection.map((point) => {
                        const isSelected = activeProjection?.year === point.year;
                        const rentVal = Math.max(0, point.cumulativeNetCashflowAED);
                        const paydownVal = point.principalPaidDownAED;
                        const appVal = point.appreciationGainAED;
                        const totalHeightPct = Math.max(
                          8,
                          Math.round(
                            ((rentVal + paydownVal + appVal) / roi.maxPositiveStack) * 100
                          )
                        );
                        const stackSum = Math.max(1, rentVal + paydownVal + appVal);
                        const appShare = (appVal / stackSum) * 100;
                        const paydownShare = (paydownVal / stackSum) * 100;
                        const rentShare = (rentVal / stackSum) * 100;

                        return (
                          <button
                            key={point.year}
                            type="button"
                            onMouseEnter={() => setInspectedYear(point.year)}
                            onFocus={() => setInspectedYear(point.year)}
                            onClick={() => setInspectedYear(point.year)}
                            aria-label={`${copy.yearPrefix} ${point.year}: ${formatCurrency(
                              point.netProfitAED,
                              locale,
                              currency
                            )}`}
                            className="flex-1 h-full flex flex-col justify-end items-center gap-1 group focus:outline-none"
                          >
                            <div
                              style={{ height: `${totalHeightPct}%` }}
                              className={`w-full max-w-[26px] rounded-t-sm overflow-hidden flex flex-col justify-end transition-opacity ${
                                isSelected
                                  ? 'ring-1 ring-[#C5A939] opacity-100'
                                  : 'opacity-75 group-hover:opacity-100'
                              }`}
                            >
                              {appShare > 0 && (
                                <div
                                  style={{ height: `${appShare}%` }}
                                  className="w-full bg-[#C5A939]"
                                />
                              )}
                              {paydownShare > 0 && (
                                <div
                                  style={{ height: `${paydownShare}%` }}
                                  className="w-full bg-[#8A7523]"
                                />
                              )}
                              {rentShare > 0 && (
                                <div
                                  style={{ height: `${rentShare}%` }}
                                  className="w-full bg-emerald-600/85 dark:bg-emerald-500/80"
                                />
                              )}
                            </div>
                            <span
                              className={`text-[10px] tabular-nums ${
                                isSelected
                                  ? 'font-bold text-[var(--awzan-gold-text)]'
                                  : 'text-[var(--awzan-ink-muted)]'
                              }`}
                            >
                              {formatNumber(point.year, locale)}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Chart Legend */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[var(--awzan-ink-secondary)]">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-xs bg-[#C5A939]" aria-hidden="true" />
                        {copy.appreciationLegend}
                      </span>
                      {strategy === 'financed' && (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-xs bg-[#8A7523]" aria-hidden="true" />
                          {copy.equityPaydownLegend}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-xs bg-emerald-600/85 dark:bg-emerald-500/80"
                          aria-hidden="true"
                        />
                        {copy.rentalCashflowLegend}
                      </span>
                    </div>
                  </div>

                  {/* Exit & Total ROI Summary Ledger */}
                  <dl className="space-y-2 text-xs pt-3 border-t border-[var(--awzan-border)]">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[var(--awzan-ink-muted)]">{copy.initialCashLabel}</dt>
                      <dd className="font-semibold tabular-nums text-[var(--awzan-ink)]">
                        {formatCurrency(roi.initialCashInvestedAED, locale, currency)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[var(--awzan-ink-muted)]">{copy.exitValueLabel}</dt>
                      <dd className="font-semibold tabular-nums text-[var(--awzan-ink)]">
                        {formatCurrency(
                          roi.finalYear?.propertyValueAED ?? mortgage.safePriceAED,
                          locale,
                          currency
                        )}
                      </dd>
                    </div>
                    {strategy === 'financed' && (
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-[var(--awzan-ink-muted)]">{copy.remainingDebtLabel}</dt>
                        <dd className="font-semibold tabular-nums text-[var(--awzan-ink)]">
                          {formatCurrency(roi.finalYear?.remainingLoanAED ?? 0, locale, currency)}
                        </dd>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--awzan-border)]">
                      <dt className="font-medium text-[var(--awzan-ink)]">{copy.totalProfitLabel}</dt>
                      <dd className="font-bold tabular-nums text-[var(--awzan-gold-text)]">
                        {(roi.finalYear?.netProfitAED ?? 0) >= 0 ? '+' : '−'}
                        {formatCurrency(
                          Math.abs(roi.finalYear?.netProfitAED ?? 0),
                          locale,
                          currency
                        )}
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <dt className="text-[var(--awzan-ink-muted)]">
                        {copy.totalRoiLabel} ({formatNumber(roi.safeHoldYears, locale)}{' '}
                        {copy.yearsUnit})
                      </dt>
                      <dd className="font-bold tabular-nums text-[var(--awzan-ink)]">
                        {(roi.finalYear?.totalRoiPct ?? 0).toFixed(1)}% · {copy.annualizedRoiLabel}:{' '}
                        {roi.annualizedRoiPct.toFixed(1)}%
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="space-y-3">
                  <p className="text-[11px] text-[var(--awzan-ink-muted)] leading-relaxed">
                    {copy.disclaimer}
                  </p>
                  <Link
                    to="/services/property-management"
                    className="inline-flex items-center justify-center w-full px-4 py-2.5 rounded-md text-xs font-semibold border border-[var(--awzan-border)] bg-[var(--awzan-surface)] text-[var(--awzan-ink)] hover:border-[#C5A939] transition-colors min-h-[40px]"
                  >
                    {copy.roiServiceCta}
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
