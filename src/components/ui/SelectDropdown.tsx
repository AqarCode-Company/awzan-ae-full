import { Check, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { LUXURY_EASE } from '../motion/MotionPrimitives';

export interface DropdownOption {
  value: string;
  label: string;
  description?: string;
}

interface SelectDropdownProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  placeholder?: string;
  error?: string;
  icon?: ReactNode;
  size?: 'sm' | 'md';
  surface?: 'bg' | 'surface';
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}

export function SelectDropdown({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select...',
  error,
  icon,
  size = 'md',
  surface = 'bg',
  disabled = false,
  className = '',
  ariaLabel,
}: SelectDropdownProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(() =>
    Math.max(
      0,
      options.findIndex((opt) => opt.value === value)
    )
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();
  const labelId = useId();

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    const idx = options.findIndex((opt) => opt.value === value);
    if (idx >= 0) setActiveIndex(idx);
  }, [value, options]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % options.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIndex(options.length - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const chosen = options[activeIndex];
      if (chosen) {
        onChange(chosen.value);
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
  };

  const heightCls = size === 'sm' ? 'h-[38px] text-xs px-3' : 'h-11 text-sm px-3.5';
  const surfaceBg = surface === 'surface' ? 'bg-[var(--awzan-surface)]' : 'bg-[var(--awzan-bg)]';

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {label && (
        <label
          id={labelId}
          className="block text-xs font-medium text-[var(--awzan-ink-secondary)] mb-1.5"
        >
          {label}
        </label>
      )}

      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-labelledby={label ? labelId : undefined}
        aria-label={!label ? ariaLabel || placeholder : undefined}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className={`w-full ${heightCls} rounded-md border flex items-center justify-between gap-2 text-start transition-colors duration-150 ${surfaceBg} text-[var(--awzan-ink)] disabled:opacity-50 ${
          open
            ? 'border-[#C5A939] ring-1 ring-[#C5A939]/40'
            : error
              ? 'border-red-500/70'
              : 'border-[var(--awzan-border)] hover:border-[#C5A939]'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          {icon && <span className="shrink-0 text-[var(--awzan-ink-muted)]">{icon}</span>}
          <span className={`truncate ${selectedOption ? 'text-[var(--awzan-ink)]' : 'text-[var(--awzan-ink-muted)]'}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-[var(--awzan-ink-muted)] transition-transform duration-200 ${
            open ? 'rotate-180 text-[#C5A939]' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: LUXURY_EASE }}
            className="absolute z-50 mt-1.5 w-full min-w-[180px] rounded-lg border border-[var(--awzan-border-strong)] bg-[var(--awzan-surface)] shadow-xl overflow-hidden"
          >
            <ul
              id={listboxId}
              role="listbox"
              className="max-h-80 overflow-y-auto awzan-inner-scroll p-1.5 space-y-0.5"
            >
              {options.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isHighlighted = idx === activeIndex;
                return (
                  <li
                    key={opt.value}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                      buttonRef.current?.focus();
                    }}
                    className={`cursor-pointer flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-xs transition-colors ${
                      isSelected
                        ? 'bg-[#C5A939]/14 text-[var(--awzan-ink)] font-semibold'
                        : isHighlighted
                          ? 'bg-[var(--awzan-surface-muted)] text-[var(--awzan-ink)]'
                          : 'text-[var(--awzan-ink-secondary)]'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 shrink-0 text-[#C5A939]" aria-hidden="true" />}
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
