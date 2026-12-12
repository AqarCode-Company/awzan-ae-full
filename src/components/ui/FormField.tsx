import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leadingIcon?: ReactNode;
  inputSize?: 'sm' | 'md';
}

export function TextInput({
  label,
  error,
  leadingIcon,
  inputSize = 'md',
  className = '',
  ...rest
}: TextInputProps) {
  const heightCls = inputSize === 'sm' ? 'h-10 text-xs' : 'h-11 text-sm';

  return (
    <div>
      {label && (
        <label className="block text-xs font-medium text-[var(--awzan-ink-secondary)] mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        {leadingIcon && (
          <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-[var(--awzan-ink-muted)]">
            {leadingIcon}
          </span>
        )}
        <input
          className={`w-full min-w-0 ${heightCls} ${
            leadingIcon ? 'ps-9 pe-3' : 'px-3.5'
          } rounded-md border bg-[var(--awzan-bg)] text-[var(--awzan-ink)] placeholder:text-[var(--awzan-ink-muted)] transition-colors focus:outline-none ${
            error
              ? 'border-red-500/70 focus:border-red-500'
              : 'border-[var(--awzan-border)] focus:border-[#C5A939]'
          } ${className}`}
          {...rest}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function TextArea({ label, error, className = '', ...rest }: TextAreaProps) {
  return (
    <div>
      {label && (
        <label className="block text-xs font-medium text-[var(--awzan-ink-secondary)] mb-1.5">
          {label}
        </label>
      )}
      <textarea
        className={`w-full p-3.5 rounded-md border bg-[var(--awzan-bg)] text-sm text-[var(--awzan-ink)] placeholder:text-[var(--awzan-ink-muted)] transition-colors focus:outline-none ${
          error
            ? 'border-red-500/70 focus:border-red-500'
            : 'border-[var(--awzan-border)] focus:border-[#C5A939]'
        } ${className}`}
        {...rest}
      />
      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
