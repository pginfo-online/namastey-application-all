import React, { useState } from 'react';
import { Music2 } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  aspectClassName?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  aspectClassName = '',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#181614] text-[#F2E9D8]/70 border border-[#C9B99A]/20 ${aspectClassName} ${className}`}
      >
        <Music2 className="w-8 h-8 text-[#C65D32] mb-2" strokeWidth={1.5} />
        <span className="text-xs font-mono tracking-wider uppercase text-[#C9B99A]/80 px-4 text-center">
          {fallbackTitle || alt}
        </span>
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
};
