import { useState } from 'react';
import { HangerIcon } from './HangerLogo';

interface GarmentImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function GarmentImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
}: GarmentImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-surface-container-low flex flex-col items-center justify-center gap-2 p-3 text-center border border-outline/60"
      >
        <HangerIcon className="w-7 h-7 text-primary/70" />
        {fallbackLabel ? (
          <span className="text-[11px] font-medium text-on-surface-variant line-clamp-2">
            {fallbackLabel}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
