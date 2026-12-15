import React, { useEffect, useState } from 'react';

interface AssetImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const AssetImage: React.FC<AssetImageProps> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        className={`flex items-center justify-center bg-light-surface-container-low text-light-primary ${className}`}
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
          diamond
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
