import { Building2 } from 'lucide-react';
import { useState } from 'react';

interface ArchitecturalImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
}

export function ArchitecturalImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  loading = 'lazy',
}: ArchitecturalImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 bg-[var(--awzan-surface-muted)] text-[var(--awzan-ink-muted)] border border-[var(--awzan-border)]"
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 text-[var(--awzan-gold)]" aria-hidden="true" />
        <span className="text-xs font-medium text-center max-w-[22ch]">{fallbackLabel || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
