import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { usePlatform } from '../../context/PlatformContext';
import {
  HeroStaggerGroup,
  HeroStaggerItem,
  LUXURY_SPRING,
} from '../motion/MotionPrimitives';
import { UtilityToolbar } from './UtilityToolbar';

interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
}

export function PageHeader({ title, subtitle, breadcrumbs }: PageHeaderProps) {
  const { locale, dir } = usePlatform();
  const Separator = dir === 'rtl' ? ChevronLeft : ChevronRight;

  return (
    <section className="relative border-b border-[var(--awzan-border)] bg-[var(--awzan-surface)] overflow-hidden">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-8 sm:py-10">
        <HeroStaggerGroup staggerDelay={0.075} delayChildren={0.02} className="space-y-5">
          <HeroStaggerItem yOffset={12}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--awzan-ink-muted)]">
                <Link to="/" className="hover:text-[var(--awzan-ink)] transition-colors">
                  {locale === 'ar' ? 'الرئيسية' : 'Home'}
                </Link>
                {breadcrumbs?.map((crumb, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1.5">
                    <Separator className="w-3.5 h-3.5" aria-hidden="true" />
                    {crumb.to ? (
                      <Link to={crumb.to} className="hover:text-[var(--awzan-ink)] transition-colors">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="text-[var(--awzan-ink)] font-medium">{crumb.label}</span>
                    )}
                  </span>
                ))}
              </nav>

              <UtilityToolbar variant="subpage" />
            </div>
          </HeroStaggerItem>

          <div className="max-w-3xl space-y-2.5">
            <HeroStaggerItem yOffset={22}>
              <div className="overflow-hidden">
                <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[var(--awzan-ink)]">
                  {title}
                </h1>
              </div>
            </HeroStaggerItem>
            {subtitle && (
              <HeroStaggerItem yOffset={16}>
                <p className="text-sm sm:text-base text-[var(--awzan-ink-secondary)] leading-relaxed">
                  {subtitle}
                </p>
              </HeroStaggerItem>
            )}
          </div>
        </HeroStaggerGroup>
      </div>

      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ ...LUXURY_SPRING, delay: 0.12 }}
        className={`h-[2px] w-28 bg-[#C5A939] ${
          dir === 'rtl' ? 'origin-right me-auto ms-4 sm:ms-8' : 'origin-left ms-4 sm:ms-8'
        }`}
      />
    </section>
  );
}
