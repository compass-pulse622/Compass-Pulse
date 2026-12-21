import type { ReactNode } from 'react';
import { AD_CONFIG, UI_TEXT, type Language } from '../config/constants';

export type AdSlotVariant = 'skyscraper' | 'banner';

interface AdSlotProps {
  variant: AdSlotVariant;
  slotId: string;
  lang: Language;
  /** Optional custom ad creative (e.g. AdSense unit or sponsor card). */
  children?: ReactNode;
  /** Explicitly mark the slot unfilled (collapses when showPlaceholderWhenUnfilled is false). */
  unfilled?: boolean;
  className?: string;
}

export function AdSlot({
  variant,
  slotId,
  lang,
  children,
  unfilled = false,
  className = '',
}: AdSlotProps) {
  if (!AD_CONFIG.enabled) {
    return null;
  }

  const hasContent = Boolean(children) && !unfilled;

  if (!hasContent && !AD_CONFIG.showPlaceholderWhenUnfilled) {
    return null;
  }

  const text = UI_TEXT[lang];

  if (variant === 'skyscraper') {
    return (
      <div
        role="complementary"
        aria-label={text.adSlotAria}
        data-ad-slot={slotId}
        data-ad-client={AD_CONFIG.adClient || undefined}
        data-ad-format="vertical"
        className={`flex flex-col items-center gap-1.5 w-[160px] ${className}`}
      >
        <span className="text-[11px] leading-[14px] font-medium tracking-[0.04em] text-cp-text-muted/75 dark:text-cp-dark-text-muted/70 select-none">
          {text.adLabel}
        </span>

        <div className="w-[160px] h-[600px] rounded-2xl border border-dashed border-cp-border-strong/80 dark:border-cp-dark-border-strong/80 bg-cp-surface-low/65 dark:bg-cp-dark-card/65 flex items-center justify-center overflow-hidden transition-[background-color,border-color] duration-150">
          {hasContent ? (
            children
          ) : (
            <div className="px-4 text-center flex flex-col items-center gap-1.5 select-none">
              <span className="text-[12px] font-medium text-cp-text-muted/85 dark:text-cp-dark-text-muted/85">
                {text.adPlaceholderTitle}
              </span>
              <span className="text-[11px] text-cp-text-muted/65 dark:text-cp-dark-text-muted/60 tabular-nums">
                160 × 600
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      role="complementary"
      aria-label={text.adSlotAria}
      data-ad-slot={slotId}
      data-ad-client={AD_CONFIG.adClient || undefined}
      data-ad-format="horizontal"
      className={`w-full flex flex-col items-center gap-1.5 ${className}`}
    >
      <span className="text-[11px] leading-[14px] font-medium tracking-[0.04em] text-cp-text-muted/75 dark:text-cp-dark-text-muted/70 select-none">
        {text.adLabel}
      </span>

      <div className="w-full max-w-[320px] h-[50px] sm:max-w-[728px] sm:h-[90px] rounded-xl border border-dashed border-cp-border-strong/80 dark:border-cp-dark-border-strong/80 bg-cp-surface-low/65 dark:bg-cp-dark-card/65 flex items-center justify-center overflow-hidden transition-[background-color,border-color] duration-150">
        {hasContent ? (
          children
        ) : (
          <div className="px-3 text-center flex items-center justify-center gap-2 select-none">
            <span className="text-[12px] font-medium text-cp-text-muted/85 dark:text-cp-dark-text-muted/85">
              {text.adPlaceholderTitle}
            </span>
            <span className="text-[11px] text-cp-text-muted/65 dark:text-cp-dark-text-muted/60 tabular-nums sm:hidden">
              320 × 50
            </span>
            <span className="text-[11px] text-cp-text-muted/65 dark:text-cp-dark-text-muted/60 tabular-nums hidden sm:inline">
              728 × 90
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
