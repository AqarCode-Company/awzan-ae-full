import {
  ArrowLeftRight,
  Bookmark,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Globe,
  Info,
  Landmark,
  MapPin,
  Menu,
  Monitor,
  Moon,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePlatform } from '../../context/PlatformContext';
import type { ThemeMode } from '../../types/awzan';
import { LUXURY_EASE } from '../motion/MotionPrimitives';
import { SegmentedControl } from '../ui';

export function SiteHeader() {
  const {
    locale,
    dir,
    t,
    toggleLocale,
    theme,
    resolvedTheme,
    setTheme,
    favorites,
    compareIds,
    setSavedDrawerOpen,
    setCompareDrawerOpen,
  } = usePlatform();

  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const optionsRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const isScrolled = latest > 16;
    if (isScrolled !== scrolled) {
      setScrolled(isScrolled);
    }
  });

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setOptionsOpen(false);
  }, [location.pathname, location.search]);

  // Close desktop options dropdown & mobile dropdown on Escape or outside click
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOptionsOpen(false);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (optionsRef.current && !optionsRef.current.contains(target)) {
        setOptionsOpen(false);
      }
      if (headerRef.current && !headerRef.current.contains(target)) {
        setMobileOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  const navItems = [
    { to: '/properties', label: t.nav.properties, icon: Building2 },
    { to: '/locations', label: t.nav.locations, icon: MapPin },
    { to: '/developers', label: t.nav.developers, icon: Landmark },
    { to: '/services', label: t.nav.services, icon: Compass },
    { to: '/about', label: t.nav.about, icon: Info },
  ];

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  const DirectionalChevron = dir === 'rtl' ? ChevronLeft : ChevronRight;

  return (
    <>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMobileOpen(false)}
            className="lg:hidden fixed inset-0 z-30 bg-black/45 backdrop-blur-xs"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <header
        ref={headerRef}
        className={`sticky top-0 z-40 w-full transition-all duration-200 ${
          scrolled
            ? 'border-b border-[var(--awzan-border-strong)] bg-[var(--awzan-bg)]/96 backdrop-blur-xl shadow-sm'
            : 'border-b border-[var(--awzan-border)] bg-[var(--awzan-bg)]/90 backdrop-blur-md'
        }`}
      >
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 lg:gap-8 px-4 sm:px-8 h-16">
        {/* Zone 1: Single-line Brand Wordmark + Favicon Emblem */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[var(--awzan-ink)] whitespace-nowrap shrink-0"
        >
          <img
            src="/favicon.png"
            alt=""
            className="w-7 h-7 object-contain shrink-0 rounded-sm"
            aria-hidden="true"
          />
          <span>{t.brandWordmark}</span>
        </Link>

        {/* Zone 2: 5 concise single-line text links (Desktop lg+) */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-6 xl:gap-7 text-sm font-medium text-[var(--awzan-ink-secondary)]"
        >
          {navItems.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[var(--awzan-ink)] ${
                  active ? 'text-[var(--awzan-ink)] font-semibold' : ''
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <motion.span
                    layoutId="awzan-nav-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#C5A939]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Desktop Options Icon Dropdown + Primary CTA + Mobile Dropdown Trigger */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Desktop / Tablet Preferences & Quick Tools Dropdown Icon */}
          <div ref={optionsRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setOptionsOpen((prev) => !prev);
                setMobileOpen(false);
              }}
              aria-expanded={optionsOpen}
              aria-haspopup="menu"
              aria-label={locale === 'ar' ? 'خيارات اللغة والمظهر والمحفوظات' : 'Display, language, and saved options'}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-10 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                optionsOpen
                  ? 'border-[#C5A939] bg-[var(--awzan-surface)] text-[var(--awzan-ink)]'
                  : 'border-[var(--awzan-border)] bg-[var(--awzan-surface)] text-[var(--awzan-ink)] hover:border-[#C5A939]/70'
              }`}
            >
              {resolvedTheme === 'dark' ? (
                <Moon className="w-3.5 h-3.5 text-[#C5A939]" aria-hidden="true" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-[#C5A939]" aria-hidden="true" />
              )}
              <SlidersHorizontal className="hidden sm:inline w-3.5 h-3.5 text-[var(--awzan-ink-secondary)]" aria-hidden="true" />
              <span className="hidden xl:inline text-[var(--awzan-ink-secondary)]">
                {locale === 'ar' ? 'العربية' : 'EN'}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[var(--awzan-ink-muted)] transition-transform duration-200 ${
                  optionsOpen ? 'rotate-180 text-[#C5A939]' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {optionsOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.2, ease: LUXURY_EASE }}
                  className="absolute end-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-[var(--awzan-border-strong)] bg-[var(--awzan-surface)] shadow-xl p-4 space-y-4 z-50"
                >
                  {/* Theme Section */}
                  <div className="space-y-2">
                    <div className="text-[11px] font-medium text-[var(--awzan-ink-muted)]">
                      {locale === 'ar' ? 'مظهر المنصة' : 'Appearance'}
                    </div>
                    <SegmentedControl<ThemeMode>
                      ariaLabel={locale === 'ar' ? 'اختيار المظهر' : 'Theme mode'}
                      value={theme}
                      onChange={setTheme}
                      options={[
                        {
                          value: 'light',
                          label: t.preferences.themeLight,
                          icon: <Sun className="w-3.5 h-3.5" aria-hidden="true" />,
                        },
                        {
                          value: 'dark',
                          label: t.preferences.themeDark,
                          icon: <Moon className="w-3.5 h-3.5" aria-hidden="true" />,
                        },
                        {
                          value: 'system',
                          label: locale === 'ar' ? 'تلقائي' : 'Auto',
                          icon: <Monitor className="w-3.5 h-3.5" aria-hidden="true" />,
                        },
                      ]}
                    />
                  </div>

                  {/* Language Section */}
                  <div className="pt-3 border-t border-[var(--awzan-border)] flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-[var(--awzan-ink-secondary)]">
                      {locale === 'ar' ? 'اللغة' : 'Language'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        toggleLocale();
                        setOptionsOpen(false);
                      }}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-[var(--awzan-border)] bg-[var(--awzan-bg)] text-xs font-semibold text-[var(--awzan-ink)] hover:border-[#C5A939] transition-colors"
                    >
                      <Globe className="w-3.5 h-3.5 text-[#C5A939]" aria-hidden="true" />
                      <span>{t.preferences.languageLabel}</span>
                    </button>
                  </div>

                  {/* Saved & Compare Quick Actions */}
                  <div className="pt-3 border-t border-[var(--awzan-border)] grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setOptionsOpen(false);
                        setSavedDrawerOpen(true);
                      }}
                      className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-[var(--awzan-border)] bg-[var(--awzan-bg)] text-xs font-medium text-[var(--awzan-ink)] hover:border-[#C5A939] transition-colors"
                    >
                      <Bookmark className="w-3.5 h-3.5 text-[#C5A939]" aria-hidden="true" />
                      <span>{t.preferences.saved}</span>
                      {favorites.length > 0 && (
                        <span className="tabular-nums opacity-80">({favorites.length})</span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setOptionsOpen(false);
                        setCompareDrawerOpen(true);
                      }}
                      className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-[var(--awzan-border)] bg-[var(--awzan-bg)] text-xs font-medium text-[var(--awzan-ink)] hover:border-[#C5A939] transition-colors"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5 text-[#C5A939]" aria-hidden="true" />
                      <span>{t.preferences.compare}</span>
                      {compareIds.length > 0 && (
                        <span className="tabular-nums opacity-80">({compareIds.length}/3)</span>
                      )}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Primary CTA (tablet & desktop) */}
          <Link
            to="/contact"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 bg-[var(--awzan-accent-surface)] text-[var(--awzan-accent-ink)] hover:opacity-90 transition-opacity duration-150 h-10"
          >
            {t.nav.contact}
          </Link>

          {/* Mobile Responsive Dropdown Menu Button */}
          <button
            type="button"
            onClick={() => {
              setMobileOpen((prev) => !prev);
              setOptionsOpen(false);
            }}
            className={`lg:hidden inline-flex items-center justify-center gap-1.5 px-2.5 h-10 rounded-md border transition-colors ${
              mobileOpen
                ? 'border-[#C5A939] bg-[var(--awzan-surface)] text-[var(--awzan-ink)]'
                : 'border-[var(--awzan-border)] bg-[var(--awzan-surface)] text-[var(--awzan-ink)] hover:bg-[var(--awzan-surface-muted)]'
            }`}
            aria-label={mobileOpen ? t.nav.close : t.nav.menu}
            aria-expanded={mobileOpen}
          >
            <AnimatePresence mode="wait" initial={false}>
              {mobileOpen ? (
                <motion.span
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <X className="w-5 h-5" />
                </motion.span>
              ) : (
                <motion.span
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Menu className="w-5 h-5" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Floating Responsive Mobile Dropdown Panel */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: LUXURY_EASE }}
            className="lg:hidden absolute top-full inset-x-3 sm:inset-x-6 mt-2 z-50 rounded-xl border border-[var(--awzan-border-strong)] bg-[var(--awzan-surface)] shadow-2xl overflow-hidden"
          >
            <div className="max-h-[calc(100dvh-5.5rem)] overflow-y-auto awzan-inner-scroll p-4 space-y-4">
                <nav aria-label="Mobile navigation" className="space-y-1">
                  {navItems.map((item, idx) => {
                    const Icon = item.icon;
                    const active = isActive(item.to);
                    return (
                      <motion.div
                        key={item.to}
                        initial={{ opacity: 0, x: dir === 'rtl' ? 10 : -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.22, delay: idx * 0.04, ease: LUXURY_EASE }}
                      >
                        <Link
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center justify-between px-3.5 py-3 rounded-lg text-sm font-medium min-h-[46px] transition-colors ${
                            active
                              ? 'bg-[#C5A939]/14 text-[var(--awzan-ink)] font-semibold'
                              : 'text-[var(--awzan-ink-secondary)] hover:bg-[var(--awzan-surface-muted)] hover:text-[var(--awzan-ink)]'
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <Icon className="w-4 h-4 text-[#C5A939] shrink-0" aria-hidden="true" />
                            <span>{item.label}</span>
                          </span>
                          <DirectionalChevron className="w-4 h-4 opacity-60" aria-hidden="true" />
                        </Link>
                      </motion.div>
                    );
                  })}
                </nav>

                {/* Primary CTA in mobile dropdown */}
                <Link
                  to="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="w-full inline-flex items-center justify-center px-4 py-3 rounded-lg text-sm font-semibold bg-[var(--awzan-accent-surface)] text-[var(--awzan-accent-ink)] min-h-[46px]"
                >
                  {t.nav.contact}
                </Link>

                {/* Quick Preferences Bar inside mobile dropdown */}
                <div className="pt-3 border-t border-[var(--awzan-border)] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <SegmentedControl<ThemeMode>
                      ariaLabel={locale === 'ar' ? 'اختيار المظهر' : 'Theme mode'}
                      value={theme}
                      onChange={setTheme}
                      options={[
                        {
                          value: 'light',
                          label: t.preferences.themeLight,
                          icon: <Sun className="w-3.5 h-3.5" aria-hidden="true" />,
                        },
                        {
                          value: 'dark',
                          label: t.preferences.themeDark,
                          icon: <Moon className="w-3.5 h-3.5" aria-hidden="true" />,
                        },
                        {
                          value: 'system',
                          label: locale === 'ar' ? 'تلقائي' : 'Auto',
                          icon: <Monitor className="w-3.5 h-3.5" aria-hidden="true" />,
                        },
                      ]}
                    />

                    <button
                      type="button"
                      onClick={() => {
                        toggleLocale();
                        setMobileOpen(false);
                      }}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-[var(--awzan-border)] bg-[var(--awzan-bg)] text-xs font-semibold text-[var(--awzan-ink)] min-h-[40px]"
                    >
                      <Globe className="w-3.5 h-3.5 text-[#C5A939]" aria-hidden="true" />
                      <span>{t.preferences.languageLabel}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        setSavedDrawerOpen(true);
                      }}
                      className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-md border border-[var(--awzan-border)] bg-[var(--awzan-bg)] text-xs font-medium text-[var(--awzan-ink)] min-h-[42px]"
                    >
                      <Bookmark className="w-3.5 h-3.5 text-[#C5A939]" aria-hidden="true" />
                      <span>{t.preferences.saved}</span>
                      {favorites.length > 0 && (
                        <span className="tabular-nums opacity-80">({favorites.length})</span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        setCompareDrawerOpen(true);
                      }}
                      className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-md border border-[var(--awzan-border)] bg-[var(--awzan-bg)] text-xs font-medium text-[var(--awzan-ink)] min-h-[42px]"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5 text-[#C5A939]" aria-hidden="true" />
                      <span>{t.preferences.compare}</span>
                      {compareIds.length > 0 && (
                        <span className="tabular-nums opacity-80">({compareIds.length}/3)</span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
        )}
      </AnimatePresence>
      </header>
    </>
  );
}
