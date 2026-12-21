import { useState } from 'react';
import { BRAND_LOGO_PATH } from '../config/constants';

export function BrandMark() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="flex items-center gap-3 shrink-0">
      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden bg-[#101729] border border-cp-border/70 dark:border-cp-dark-border-strong/70 shadow-sm shrink-0 flex items-center justify-center">
        {imgFailed ? (
          <svg
            viewBox="0 0 36 36"
            className="w-8 h-8 sm:w-9 sm:h-9"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="18" cy="18" r="14" stroke="#3B82F6" strokeWidth="1.75" strokeOpacity="0.55" />
            <circle cx="18" cy="18" r="9" stroke="#60A5FA" strokeWidth="1.5" strokeOpacity="0.7" />
            <path d="M18 4L20.5 15.5L18 18L15.5 15.5L18 4Z" fill="#EA580C" />
            <path d="M18 32L15.5 20.5L18 18L20.5 20.5L18 32Z" fill="#3B82F6" />
            <path d="M4 18L15.5 15.5L18 18L15.5 20.5L4 18Z" fill="#3B82F6" />
            <path d="M32 18L20.5 20.5L18 18L20.5 15.5L32 18Z" fill="#EA580C" />
            <circle cx="18" cy="18" r="2.2" fill="#FFFFFF" />
          </svg>
        ) : (
          <img
            src={BRAND_LOGO_PATH}
            alt="Compass Pulse logo"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover [transform:scale(2)_translateY(6.45%)]"
          />
        )}
      </div>
      <span className="latin-isolate text-[20px] sm:text-[21px] leading-none font-bold tracking-[-0.02em] text-cp-text dark:text-cp-dark-text whitespace-nowrap">
        Compass <span className="text-cp-primary-container dark:text-cp-dark-primary">Pulse</span>
      </span>
    </div>
  );
}
