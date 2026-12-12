import { motion } from 'motion/react';
import { useId, type ReactNode } from 'react';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
  hideLabelOnMobile?: boolean;
}

interface SegmentedControlProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: SegmentedOption<T>[];
  ariaLabel: string;
  variant?: 'surface' | 'hero';
}

export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  variant = 'surface',
}: SegmentedControlProps<T>) {
  const layoutId = useId();
  const isHero = variant === 'hero';

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-1 p-1 rounded-lg border min-h-[40px] ${
        isHero
          ? 'bg-black/50 border-white/25 backdrop-blur-md'
          : 'bg-[var(--awzan-surface-muted)] border-[var(--awzan-border)]'
      }`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            aria-pressed={active}
            className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors min-h-[32px] ${
              active
                ? isHero
                  ? 'text-[#111215]'
                  : 'text-[var(--awzan-accent-ink)]'
                : isHero
                  ? 'text-white/80 hover:text-white'
                  : 'text-[var(--awzan-ink-secondary)] hover:text-[var(--awzan-ink)]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={`seg-${layoutId}`}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className={`absolute inset-0 rounded-md ${
                  isHero ? 'bg-[#C5A939]' : 'bg-[var(--awzan-accent-surface)]'
                }`}
              />
            )}
            {opt.icon && <span className="relative z-10 shrink-0">{opt.icon}</span>}
            <span className={`relative z-10 ${opt.hideLabelOnMobile ? 'hidden sm:inline' : ''}`}>
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
