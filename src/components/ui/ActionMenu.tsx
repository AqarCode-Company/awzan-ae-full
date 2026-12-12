import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { LUXURY_EASE } from '../motion/MotionPrimitives';

export interface ActionMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  onClick?: () => void;
  href?: string;
  external?: boolean;
}

interface ActionMenuProps {
  triggerLabel: string;
  triggerIcon?: ReactNode;
  items: ActionMenuItem[];
  align?: 'start' | 'end';
}

export function ActionMenu({
  triggerLabel,
  triggerIcon,
  items,
  align = 'end',
}: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-medium border border-[var(--awzan-border)] bg-[var(--awzan-surface)] text-[var(--awzan-ink)] hover:border-[#C5A939] transition-colors min-h-[38px] whitespace-nowrap shrink-0"
      >
        {triggerIcon}
        <span>{triggerLabel}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[var(--awzan-ink-muted)] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: LUXURY_EASE }}
            className={`absolute z-50 mt-1.5 min-w-[210px] rounded-lg border border-[var(--awzan-border-strong)] bg-[var(--awzan-surface)] shadow-lg p-1 ${
              align === 'end' ? 'end-0' : 'start-0'
            }`}
          >
            {items.map((item) => {
              const cls =
                'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-xs font-medium text-[var(--awzan-ink)] hover:bg-[var(--awzan-surface-muted)] transition-colors text-start';
              if (item.href) {
                return (
                  <a
                    key={item.id}
                    role="menuitem"
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    onClick={() => setOpen(false)}
                    className={cls}
                  >
                    {item.icon && <span className="text-[#C5A939] shrink-0">{item.icon}</span>}
                    <span className="truncate">{item.label}</span>
                  </a>
                );
              }
              return (
                <button
                  key={item.id}
                  role="menuitem"
                  type="button"
                  onClick={() => {
                    item.onClick?.();
                    setOpen(false);
                  }}
                  className={cls}
                >
                  {item.icon && <span className="text-[#C5A939] shrink-0">{item.icon}</span>}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
