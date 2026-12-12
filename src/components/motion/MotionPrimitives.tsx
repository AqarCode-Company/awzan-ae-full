import {
  MotionConfig,
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import type { MouseEvent, ReactNode } from 'react';
import { useRef } from 'react';

export const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;

export const LUXURY_SPRING = {
  type: 'spring',
  stiffness: 250,
  damping: 26,
  mass: 0.85,
} as const;

export const CARD_SPRING = {
  type: 'spring',
  stiffness: 275,
  damping: 24,
  mass: 0.82,
} as const;

export const HOVER_SPRING = {
  type: 'spring',
  stiffness: 380,
  damping: 26,
  mass: 0.65,
} as const;

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function ScrollProgressLine() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 z-50 h-[2px] origin-left bg-[#C5A939] pointer-events-none"
      style={{ scaleX }}
    />
  );
}

export function HeroStaggerGroup({
  children,
  className = '',
  staggerDelay = 0.085,
  delayChildren = 0.04,
}: {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
  delayChildren?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
            delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HeroStaggerItem({
  children,
  className = '',
  yOffset = 22,
}: {
  children: ReactNode;
  className?: string;
  yOffset?: number;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: yOffset, scale: 0.985 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: LUXURY_SPRING,
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function EditorialMaskText({
  children,
  delay = 0,
  className = '',
  immediate = false,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  immediate?: boolean;
}) {
  if (immediate) {
    return (
      <div className="overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: '34%' }}
          animate={{ opacity: 1, y: '0%' }}
          transition={{ ...LUXURY_SPRING, delay }}
          className={className}
        >
          {children}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: '28%' }}
        whileInView={{ opacity: 1, y: '0%' }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ ...LUXURY_SPRING, delay }}
        className={className}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function EditorialReveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ ...LUXURY_SPRING, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({
  children,
  className = '',
  staggerDelay = 0.085,
  delayChildren = 0.03,
  immediate = false,
}: {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
  delayChildren?: number;
  immediate?: boolean;
}) {
  const variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: staggerDelay,
        delayChildren,
      },
    },
  };

  if (immediate) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={variants}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.05 }}
      variants={variants}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerCard({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 28, scale: 0.972 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: CARD_SPRING,
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function InteractiveSurfaceCard({
  children,
  className = '',
  hoverScale = 1.014,
}: {
  children: ReactNode;
  className?: string;
  hoverScale?: number;
}) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const sheenOpacity = useMotionValue(0);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
    sheenOpacity.set(1);
  };

  const handleMouseLeave = () => {
    sheenOpacity.set(0);
  };

  const sheenBackground = useMotionTemplate`radial-gradient(360px circle at ${mouseX}px ${mouseY}px, rgba(197, 169, 57, 0.12), transparent 72%)`;

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileTap="tap"
      variants={{
        rest: {
          y: 0,
          scale: 1,
          transition: HOVER_SPRING,
        },
        hover: {
          y: -6,
          scale: hoverScale,
          transition: HOVER_SPRING,
        },
        tap: {
          y: -2,
          scale: 0.988,
          transition: HOVER_SPRING,
        },
      }}
      className={`relative rounded-xl will-change-transform transition-shadow duration-300 hover:shadow-[0_18px_40px_-14px_rgba(17,18,21,0.16)] dark:hover:shadow-[0_22px_48px_-14px_rgba(0,0,0,0.65)] ${className}`}
    >
      <motion.div
        aria-hidden="true"
        style={{ background: sheenBackground, opacity: sheenOpacity }}
        transition={{ duration: 0.2 }}
        className="pointer-events-none absolute inset-0 z-10 rounded-xl"
      />
      {children}
    </motion.div>
  );
}

export function SpringHoverMedia({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        rest: { scale: 1 },
        hover: { scale: 1.055 },
        tap: { scale: 1.03 },
      }}
      transition={LUXURY_SPRING}
      className={`w-full h-full will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function ParallaxBackdrop({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '15%']);
  const scale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);

  return (
    <div ref={ref} className={`absolute inset-0 overflow-hidden ${className}`}>
      <motion.div
        initial={{ opacity: 0.85, scale: 1.06 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={LUXURY_SPRING}
        className="w-full h-full"
      >
        <motion.div style={{ y, scale }} className="w-full h-full will-change-transform">
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}

export function ParallaxMediaFrame({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div style={{ y, scale: 1.12 }} className="w-full h-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

export function PageFade({
  children,
  routeKey,
}: {
  children: ReactNode;
  routeKey: string;
}) {
  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={LUXURY_SPRING}
    >
      {children}
    </motion.div>
  );
}
