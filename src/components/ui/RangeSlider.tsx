import { motion } from 'motion/react';
import { useState } from 'react';
import { usePlatform } from '../../context/PlatformContext';
import { HOVER_SPRING } from '../motion/MotionPrimitives';

interface RangeSliderProps {
  id?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  ariaLabel: string;
  minLabel?: string;
  maxLabel?: string;
}

export function RangeSlider({
  id,
  value,
  min,
  max,
  step = 1,
  onChange,
  ariaLabel,
  minLabel,
  maxLabel,
}: RangeSliderProps) {
  const { dir } = usePlatform();
  const [active, setActive] = useState(false);

  const clamped = Math.min(max, Math.max(min, value));
  const pct = max > min ? ((clamped - min) / (max - min)) * 100 : 0;

  return (
    <div className="space-y-1.5 select-none">
      <div className="relative h-6 flex items-center group">
        {/* Track Background */}
        <div className="relative w-full h-2 rounded-full bg-[var(--awzan-surface-muted)] border border-[var(--awzan-border)] overflow-hidden">
          <div
            className={`absolute inset-y-0 w-full bg-gradient-to-r from-[#B3972B] via-[#C5A939] to-[#DFC663] ${
              dir === 'rtl' ? 'origin-right' : 'origin-left'
            }`}
            style={{
              transform: `scaleX(${pct / 100})`,
            }}
          />
        </div>

        {/* Custom Thumb Visual */}
        <motion.div
          aria-hidden="true"
          animate={{
            scale: active ? 1.18 : 1,
          }}
          transition={HOVER_SPRING}
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[var(--awzan-surface)] border-2 border-[#C5A939] shadow-md flex items-center justify-center ${
            active ? 'ring-4 ring-[#C5A939]/25' : 'group-hover:ring-4 group-hover:ring-[#C5A939]/15'
          }`}
          style={{
            insetInlineStart: `calc(${pct}% - ${pct * 0.2}px)`,
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#C5A939]" />
        </motion.div>

        {/* Accessible Native Range Overlay */}
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={clamped}
          aria-label={ariaLabel}
          onChange={(e) => onChange(Number(e.target.value))}
          onPointerDown={() => setActive(true)}
          onPointerUp={() => setActive(false)}
          onBlur={() => setActive(false)}
          onFocus={() => setActive(true)}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
      </div>

      {(minLabel || maxLabel) && (
        <div className="flex items-center justify-between text-[11px] text-[var(--awzan-ink-muted)] tabular-nums">
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
      )}
    </div>
  );
}
