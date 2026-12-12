import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { usePlatform } from '../../context/PlatformContext';
import { LUXURY_SPRING } from '../motion/MotionPrimitives';

export type ToastVariant = 'success' | 'info' | 'warning' | 'error';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
  action?: ToastAction;
}

interface ToastItem extends ToastInput {
  id: string;
  variant: ToastVariant;
  duration: number;
}

interface ToastContextValue {
  showToast: (toast: ToastInput) => string;
  dismissToast: (id: string) => void;
  toast: {
    success: (title: string, opts?: Omit<ToastInput, 'title' | 'variant'>) => string;
    info: (title: string, opts?: Omit<ToastInput, 'title' | 'variant'>) => string;
    warning: (title: string, opts?: Omit<ToastInput, 'title' | 'variant'>) => string;
    error: (title: string, opts?: Omit<ToastInput, 'title' | 'variant'>) => string;
  };
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback((input: ToastInput) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const nextItem: ToastItem = {
      id,
      title: input.title,
      description: input.description,
      variant: input.variant ?? 'info',
      duration: input.duration ?? 4500,
      action: input.action,
    };
    setItems((prev) => [...prev.slice(-3), nextItem]);
    return id;
  }, []);

  const toast = useMemo(
    () => ({
      success: (title: string, opts?: Omit<ToastInput, 'title' | 'variant'>) =>
        showToast({ title, variant: 'success', ...opts }),
      info: (title: string, opts?: Omit<ToastInput, 'title' | 'variant'>) =>
        showToast({ title, variant: 'info', ...opts }),
      warning: (title: string, opts?: Omit<ToastInput, 'title' | 'variant'>) =>
        showToast({ title, variant: 'warning', ...opts }),
      error: (title: string, opts?: Omit<ToastInput, 'title' | 'variant'>) =>
        showToast({ title, variant: 'error', ...opts }),
    }),
    [showToast]
  );

  const value = useMemo(
    () => ({ showToast, dismissToast, toast }),
    [showToast, dismissToast, toast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <SonnerToaster items={items} onDismiss={dismissToast} />
    </ToastContext.Provider>
  );
}

function ToastCard({
  item,
  onDismiss,
  dir,
  closeLabel,
}: {
  item: ToastItem;
  onDismiss: (id: string) => void;
  dir: 'ltr' | 'rtl';
  closeLabel: string;
}) {
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(item.duration);
  const startRef = useRef(Date.now());

  useEffect(() => {
    if (paused || item.duration <= 0) return;
    startRef.current = Date.now();
    const timer = window.setTimeout(() => {
      onDismiss(item.id);
    }, remainingRef.current);

    return () => {
      window.clearTimeout(timer);
      const elapsed = Date.now() - startRef.current;
      remainingRef.current = Math.max(0, remainingRef.current - elapsed);
    };
  }, [paused, item.id, item.duration, onDismiss]);

  const icon = (() => {
    switch (item.variant) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-[#C5A939] shrink-0" aria-hidden="true" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-red-500 shrink-0" aria-hidden="true" />;
      default:
        return <Info className="w-4 h-4 text-[#C5A939] shrink-0" aria-hidden="true" />;
    }
  })();

  return (
    <motion.div
      layout
      role={item.variant === 'error' ? 'alert' : 'status'}
      initial={{ opacity: 0, y: 24, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{
        opacity: 0,
        x: dir === 'rtl' ? -36 : 36,
        scale: 0.94,
        transition: { duration: 0.2 },
      }}
      transition={LUXURY_SPRING}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="pointer-events-auto relative overflow-hidden rounded-xl border border-[var(--awzan-border-strong)] bg-[var(--awzan-surface)]/96 backdrop-blur-xl shadow-2xl p-3.5 sm:p-4"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5">{icon}</div>

        <div className="flex-1 min-w-0 space-y-1">
          <div className="text-xs sm:text-sm font-semibold text-[var(--awzan-ink)] leading-snug">
            {item.title}
          </div>
          {item.description && (
            <p className="text-xs text-[var(--awzan-ink-secondary)] leading-relaxed">
              {item.description}
            </p>
          )}
          {item.action && (
            <div className="pt-1.5">
              <button
                type="button"
                onClick={() => {
                  item.action?.onClick();
                  onDismiss(item.id);
                }}
                className="text-xs font-semibold text-[var(--awzan-gold-text)] hover:underline"
              >
                {item.action.label}
              </button>
            </div>
          )}
        </div>

        <motion.button
          type="button"
          onClick={() => onDismiss(item.id)}
          aria-label={closeLabel}
          whileHover={{ rotate: 90, scale: 1.08 }}
          whileTap={{ scale: 0.88 }}
          transition={LUXURY_SPRING}
          className="shrink-0 w-7 h-7 rounded-md border border-[var(--awzan-border)] bg-[var(--awzan-bg)] text-[var(--awzan-ink-muted)] hover:text-[var(--awzan-ink)] hover:border-[#C5A939] inline-flex items-center justify-center transition-colors"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </motion.button>
      </div>

      {/* Auto-dismiss hairline progress */}
      {!paused && item.duration > 0 && (
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 1 }}
          animate={{ scaleX: 0 }}
          transition={{ duration: item.duration / 1000, ease: 'linear' }}
          className={`absolute bottom-0 inset-x-0 h-[2px] bg-[#C5A939]/75 ${
            dir === 'rtl' ? 'origin-right' : 'origin-left'
          }`}
        />
      )}
    </motion.div>
  );
}

export function SonnerToaster({
  items,
  onDismiss,
}: {
  items: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  const { dir, t } = usePlatform();

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed bottom-16 lg:bottom-6 end-4 sm:end-6 z-[60] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((item) => (
          <ToastCard
            key={item.id}
            item={item}
            onDismiss={onDismiss}
            dir={dir}
            closeLabel={t.nav.close}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
