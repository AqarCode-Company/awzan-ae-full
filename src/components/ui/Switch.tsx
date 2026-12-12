import { motion } from 'motion/react';
import { LUXURY_SPRING } from '../motion/MotionPrimitives';

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  ariaLabel: string;
  id?: string;
}

export function Switch({
  checked,
  onChange,
  disabled = false,
  ariaLabel,
  id,
}: SwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#C5A939] ${
        checked ? 'justify-end' : 'justify-start'
      } ${
        disabled
          ? 'cursor-not-allowed opacity-70 bg-[#C5A939]/35 border-[#C5A939]/45'
          : checked
            ? 'cursor-pointer bg-[#C5A939] border-[#C5A939]'
            : 'cursor-pointer bg-[var(--awzan-surface-muted)] border-[var(--awzan-border-strong)] hover:border-[#C5A939]/60'
      }`}
    >
      <motion.span
        layout
        transition={LUXURY_SPRING}
        className={`pointer-events-none block h-4.5 w-4.5 rounded-full shadow-sm ${
          checked
            ? 'bg-[#111215]'
            : 'bg-[var(--awzan-ink-secondary)]'
        }`}
      />
    </button>
  );
}
