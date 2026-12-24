import { useState } from 'react';
import { Sun } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
}

export function SmartImage({
  src,
  alt,
  className = '',
  objectPosition = 'center center',
  fallbackLabel = 'Flor de Juá Moda Praia',
  loading = 'lazy',
}: SmartImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-linho via-areia to-linho-escuro p-6 text-center text-cacau-muted ${className}`}
      >
        <Sun className="mb-2 h-8 w-8 text-terracota" strokeWidth={1.5} />
        <span className="font-display text-sm font-medium text-cacau">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      style={{ objectPosition }}
      className={className}
    />
  );
}
