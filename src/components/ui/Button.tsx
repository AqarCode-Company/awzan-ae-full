import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'gold' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  loading = false,
  className = '',
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  const variantClasses: Record<ButtonVariant, string> = {
    primary:
      'bg-[var(--awzan-accent-surface)] text-[var(--awzan-accent-ink)] hover:opacity-90 border border-transparent',
    gold: 'bg-[#C5A939] text-[#111215] hover:bg-[#D4B94C] border border-transparent',
    outline:
      'bg-[var(--awzan-surface)] text-[var(--awzan-ink)] border border-[var(--awzan-border)] hover:border-[#C5A939]',
    ghost:
      'bg-transparent text-[var(--awzan-ink-secondary)] hover:text-[var(--awzan-ink)] hover:bg-[var(--awzan-surface-muted)] border border-transparent',
  };

  const sizeClasses: Record<ButtonSize, string> = {
    sm: 'px-3.5 py-2 text-xs min-h-[38px]',
    md: 'px-5 py-2.5 text-xs min-h-[42px]',
    lg: 'px-6 py-3.5 text-sm min-h-[44px]',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap shrink-0 transition-all duration-150 disabled:opacity-55 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...rest}
    >
      {leftIcon && <span className="shrink-0">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
}
