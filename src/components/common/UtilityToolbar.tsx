import { ArrowLeftRight, Bookmark, Globe, Monitor, Moon, Sun } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import type { ThemeMode } from '../../types/awzan';
import { SegmentedControl } from '../ui';

interface UtilityToolbarProps {
  variant?: 'hero' | 'subpage';
}

export function UtilityToolbar({ variant = 'subpage' }: UtilityToolbarProps) {
  const {
    locale,
    t,
    toggleLocale,
    theme,
    setTheme,
    favorites,
    compareIds,
    setSavedDrawerOpen,
    setCompareDrawerOpen,
  } = usePlatform();

  const isHero = variant === 'hero';

  const baseBtn = isHero
    ? 'inline-flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 bg-black/50 hover:bg-black/70 text-white border border-white/25 backdrop-blur-md min-h-[40px]'
    : 'inline-flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 bg-[var(--awzan-surface)] hover:bg-[var(--awzan-surface-muted)] text-[var(--awzan-ink)] border border-[var(--awzan-border)] min-h-[40px]';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={toggleLocale}
        className={baseBtn}
        aria-label={`Switch language to ${t.preferences.languageLabel}`}
      >
        <Globe className="w-3.5 h-3.5 text-[#C5A939]" aria-hidden="true" />
        <span>{t.preferences.languageLabel}</span>
      </button>

      <SegmentedControl<ThemeMode>
        variant={isHero ? 'hero' : 'surface'}
        ariaLabel={locale === 'ar' ? 'اختيار المظهر' : 'Theme mode'}
        value={theme}
        onChange={setTheme}
        options={[
          {
            value: 'light',
            label: t.preferences.themeLight,
            icon: <Sun className="w-3.5 h-3.5" aria-hidden="true" />,
            hideLabelOnMobile: true,
          },
          {
            value: 'dark',
            label: t.preferences.themeDark,
            icon: <Moon className="w-3.5 h-3.5" aria-hidden="true" />,
            hideLabelOnMobile: true,
          },
          {
            value: 'system',
            label: locale === 'ar' ? 'تلقائي' : 'Auto',
            icon: <Monitor className="w-3.5 h-3.5" aria-hidden="true" />,
            hideLabelOnMobile: true,
          },
        ]}
      />

      <button
        type="button"
        onClick={() => setSavedDrawerOpen(true)}
        className={baseBtn}
        aria-label={t.preferences.saved}
      >
        <Bookmark className="w-3.5 h-3.5 text-[#C5A939]" aria-hidden="true" />
        <span>{t.preferences.saved}</span>
        {favorites.length > 0 && (
          <span className="tabular-nums text-[11px] opacity-85">({favorites.length})</span>
        )}
      </button>

      <button
        type="button"
        onClick={() => setCompareDrawerOpen(true)}
        className={baseBtn}
        aria-label={t.preferences.compare}
      >
        <ArrowLeftRight className="w-3.5 h-3.5 text-[#C5A939]" aria-hidden="true" />
        <span>{t.preferences.compare}</span>
        {compareIds.length > 0 && (
          <span className="tabular-nums text-[11px] opacity-85">({compareIds.length}/3)</span>
        )}
      </button>
    </div>
  );
}
