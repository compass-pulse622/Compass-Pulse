import { memo, type KeyboardEvent, type MouseEvent } from 'react';
import { Bookmark } from 'lucide-react';
import { UI_TEXT, type Language } from '../config/constants';
import { getPricingBadgeClasses, type DirectoryEntry } from '../utils/directoryParser';
import { WebsiteIcon } from './WebsiteIcon';

interface DirectoryCardProps {
  entry: DirectoryEntry;
  lang: Language;
  bookmarked: boolean;
  onToggleBookmark: (url: string) => void;
  onSelect: (entry: DirectoryEntry, triggerEl: HTMLElement) => void;
}

export const DirectoryCard = memo(function DirectoryCard({
  entry,
  lang,
  bookmarked,
  onToggleBookmark,
  onSelect,
}: DirectoryCardProps) {
  const text = UI_TEXT[lang];
  const isRtl = lang === 'ar';
  const description = isRtl ? entry.descAr || entry.descEn : entry.descEn || entry.descAr;
  const category1 = isRtl ? entry.category1Ar || entry.category1En : entry.category1En || entry.category1Ar;
  const aiLabel = isRtl ? entry.aiLabelAr : entry.aiLabelEn;
  const pricingLabel = isRtl
    ? entry.pricingLabelAr || entry.pricingLabelEn
    : entry.pricingLabelEn || entry.pricingLabelAr;

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(entry, event.currentTarget);
    }
  };

  const handleBookmarkClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onToggleBookmark(entry.url);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={(event) => onSelect(entry, event.currentTarget)}
      onKeyDown={handleKeyDown}
      className="h-full cursor-pointer rounded-2xl bg-cp-card dark:bg-cp-dark-card border border-cp-border dark:border-cp-dark-border p-5 shadow-[0_2px_10px_rgba(19,24,38,0.035)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.32)] hover:shadow-[0_10px_24px_rgba(0,55,128,0.08)] dark:hover:shadow-[0_10px_26px_rgba(0,0,0,0.48)] hover:-translate-y-0.5 hover:border-cp-border-strong dark:hover:border-cp-dark-primary/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary transition-[transform,box-shadow,border-color,background-color] duration-150 ease-out flex flex-col gap-3.5"
    >
      <div className="flex items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-3.5 min-w-0">
          <WebsiteIcon
            directUrl={entry.logoDirectUrl}
            faviconUrl={entry.faviconUrl}
            name={entry.name}
            sizeClass="w-11 h-11"
          />
          <h2
            className={`latin-isolate text-[16px] leading-[22px] font-semibold text-cp-text dark:text-cp-dark-text truncate ${
              lang === 'ar' ? 'text-right' : 'text-left'
            }`}
          >
            {entry.name}
          </h2>
        </div>

        <button
          type="button"
          aria-pressed={bookmarked}
          aria-label={bookmarked ? text.unsaveSiteAria(entry.name) : text.saveSiteAria(entry.name)}
          onClick={handleBookmarkClick}
          className={`inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0 transition-[background-color,color,transform] duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary ${
            bookmarked
              ? 'text-cp-primary-container dark:text-cp-dark-primary bg-cp-surface-low dark:bg-cp-dark-surface-low hover:bg-cp-surface-hover dark:hover:bg-cp-dark-surface-hover'
              : 'text-cp-text-muted/65 dark:text-cp-dark-text-muted/65 hover:text-cp-primary-container dark:hover:text-cp-dark-primary hover:bg-cp-surface-low dark:hover:bg-cp-dark-surface-low'
          }`}
        >
          <Bookmark
            className={`w-[17px] h-[17px] ${bookmarked ? 'fill-current' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      <p
        className={`text-[14px] text-cp-text-muted dark:text-cp-dark-text-muted line-clamp-2 text-pretty ${
          isRtl ? 'leading-[23px] text-right' : 'leading-[21px] text-left'
        }`}
      >
        {description}
      </p>

      <div className="mt-auto pt-1 flex flex-wrap items-center gap-1.5">
        {category1 && (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11.5px] leading-[16px] font-medium bg-cp-surface-low dark:bg-cp-dark-surface-low text-cp-secondary dark:text-cp-dark-secondary border border-cp-border/80 dark:border-cp-dark-border">
            {category1}
          </span>
        )}
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11.5px] leading-[16px] font-medium border ${
            entry.isAI
              ? 'bg-cp-tertiary-soft dark:bg-cp-dark-tertiary-soft text-cp-tertiary dark:text-cp-dark-tertiary border-cp-tertiary/20 dark:border-cp-dark-tertiary/30'
              : 'bg-cp-bg dark:bg-cp-dark-bg text-cp-text-muted dark:text-cp-dark-text-muted border-cp-border/80 dark:border-cp-dark-border'
          }`}
        >
          {aiLabel}
        </span>
        {pricingLabel && (
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11.5px] leading-[16px] font-medium border ${getPricingBadgeClasses(
              entry.pricingTier
            )}`}
          >
            {pricingLabel}
          </span>
        )}
      </div>
    </div>
  );
});
