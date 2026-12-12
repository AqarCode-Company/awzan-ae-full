import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, type ReactNode } from 'react';
import { LUXURY_EASE, LUXURY_SPRING } from '../motion/MotionPrimitives';

export function EmptyState({
  title,
  description,
  icon,
  actions,
}: {
  title: string;
  description: string;
  icon?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] p-10 sm:p-14 text-center space-y-4">
      {icon && <div className="flex justify-center text-[#C5A939]">{icon}</div>}
      <h2 className="text-xl font-semibold text-[var(--awzan-ink)]">{title}</h2>
      <p className="text-sm text-[var(--awzan-ink-secondary)] max-w-xl mx-auto leading-relaxed">
        {description}
      </p>
      {actions && <div className="flex flex-wrap items-center justify-center gap-3 pt-2">{actions}</div>}
    </div>
  );
}

export function SlideDrawer({
  open,
  onClose,
  title,
  dir = 'ltr',
  closeLabel = 'Close',
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  dir?: 'ltr' | 'rtl';
  closeLabel?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={onClose}
        >
          <motion.div
            initial={{ x: dir === 'rtl' ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: dir === 'rtl' ? '-100%' : '100%' }}
            transition={{ duration: 0.32, ease: LUXURY_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-[var(--awzan-surface)] border-s border-[var(--awzan-border)] flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--awzan-border)]">
              <h2 className="text-base font-semibold text-[var(--awzan-ink)]">{title}</h2>
              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{ rotate: 90, scale: 1.06 }}
                whileTap={{ scale: 0.9 }}
                transition={LUXURY_SPRING}
                className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-transparent hover:border-[var(--awzan-border)] hover:bg-[var(--awzan-surface-muted)] transition-colors"
                aria-label={closeLabel}
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>
            <div className="flex-1 overflow-y-auto awzan-inner-scroll p-6">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ModalDialog({
  open,
  onClose,
  title,
  headerActions,
  closeLabel = 'Close',
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  headerActions?: ReactNode;
  closeLabel?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.26, ease: LUXURY_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl max-h-[88vh] bg-[var(--awzan-surface)] border border-[var(--awzan-border)] rounded-xl flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--awzan-border)]">
              <div className="flex items-center gap-4">
                <h2 className="text-base font-semibold text-[var(--awzan-ink)]">{title}</h2>
                {headerActions}
              </div>
              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{ rotate: 90, scale: 1.06 }}
                whileTap={{ scale: 0.9 }}
                transition={LUXURY_SPRING}
                className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-transparent hover:border-[var(--awzan-border)] hover:bg-[var(--awzan-surface-muted)] transition-colors"
                aria-label={closeLabel}
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>
            <div className="flex-1 overflow-auto awzan-inner-scroll p-6">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
