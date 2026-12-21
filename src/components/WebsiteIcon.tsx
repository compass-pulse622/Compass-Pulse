import { useEffect, useState } from 'react';

interface WebsiteIconProps {
  directUrl: string | null;
  faviconUrl: string;
  name: string;
  sizeClass: string;
  lazy?: boolean;
}

export function WebsiteIcon({
  directUrl,
  faviconUrl,
  name,
  sizeClass,
  lazy = true,
}: WebsiteIconProps) {
  const initialSrc = directUrl ?? faviconUrl;
  const [src, setSrc] = useState<string>(initialSrc);
  const [exhausted, setExhausted] = useState(false);

  useEffect(() => {
    setSrc(directUrl ?? faviconUrl);
    setExhausted(false);
  }, [directUrl, faviconUrl]);

  const handleError = () => {
    if (src !== faviconUrl) {
      setSrc(faviconUrl);
      return;
    }
    setExhausted(true);
  };

  if (exhausted) {
    return (
      <div
        aria-hidden="true"
        className={`${sizeClass} rounded-xl shrink-0 flex items-center justify-center bg-cp-surface-low dark:bg-cp-dark-surface-low border border-cp-border dark:border-cp-dark-border text-cp-primary dark:text-cp-dark-primary`}
      >
        <svg viewBox="0 0 24 24" className="w-1/2 h-1/2" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18" />
          <path d="M12 3a14.5 14.5 0 0 1 0 18" />
          <path d="M12 3a14.5 14.5 0 0 0 0 18" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-xl shrink-0 overflow-hidden bg-cp-surface-low dark:bg-cp-dark-surface-low border border-cp-border/80 dark:border-cp-dark-border flex items-center justify-center p-1.5`}
    >
      <img
        src={src}
        alt={`${name} icon`}
        loading={lazy ? 'lazy' : 'eager'}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={handleError}
        className="w-full h-full object-contain rounded-[6px]"
      />
    </div>
  );
}
