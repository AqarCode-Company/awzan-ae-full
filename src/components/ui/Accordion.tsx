import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { LUXURY_EASE } from '../motion/MotionPrimitives';

export interface AccordionItem {
  id: string;
  question: string;
  answer: string;
}

export function Accordion({ items }: { items: AccordionItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="divide-y divide-[var(--awzan-border)] rounded-xl border border-[var(--awzan-border)] bg-[var(--awzan-surface)] overflow-hidden">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="w-full flex items-center justify-between gap-4 px-5 py-4 text-start text-sm font-semibold text-[var(--awzan-ink)] hover:bg-[var(--awzan-surface-muted)]/60 transition-colors min-h-[52px]"
            >
              <span>{item.question}</span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 text-[#C5A939] transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.24, ease: LUXURY_EASE }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-5 text-sm text-[var(--awzan-ink-secondary)] leading-relaxed">
                    {item.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
