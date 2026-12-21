import { useEffect, useRef } from 'react';
import { ArrowUpLeft, ArrowUpRight, Bookmark, X } from 'lucide-react';
import { UI_TEXT, type Language } from '../config/constants';
import { getPricingBadgeClasses, type DirectoryEntry } from '../utils/directoryParser';
import { WebsiteIcon } from './WebsiteIcon';

interface WebsiteModalProps {
  entry: DirectoryEntry | null;
  lang: Language;
  bookmarked: boolean;
  onToggleBookmark: (url: string) => void;
  onClose: () => void;
}

export function WebsiteModal({
  entry,
  lang,
  bookmarked,
  onToggleBookmark,
  onClose,
}: WebsiteModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!entry) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [entry, onClose]);

  if (!entry) return null;

  const text = UI_TEXT[lang];
  const isRtl = lang === 'ar';
  const description = isRtl ? entry.descAr || entry.descEn : entry.descEn || entry.descAr;
  const category1 = isRtl ? entry.category1Ar || entry.category1En : entry.category1En || entry.category1Ar;
  const category2 = isRtl ? entry.category2Ar : entry.category2En;
  const aiLabel = isRtl ? entry.aiLabelAr : entry.aiLabelEn;
  const pricingLabel = isRtl
    ? entry.pricingLabelAr || entry.pricingLabelEn
    : entry.pricingLabelEn || entry.pricingLabelAr;
  const VisitIcon = isRtl ? ArrowUpLeft : ArrowUpRight;

  return (
    <div
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="cp-backdrop-enter fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0d111a]/40 dark:bg-black/68 backdrop-blur-sm"
    >
      <section
        role="dialog"
        aria-modal="true"
        dir={text.dir}
        aria-labelledby="cp-modal-title"
        aria-describedby="cp-modal-desc"
        className="cp-modal-enter relative w-full max-w-lg rounded-2xl bg-cp-card dark:bg-cp-dark-card border border-cp-border dark:border-cp-dark-border p-6 shadow-[0_24px_60px_rgba(13,17,26,0.2)] dark:shadow-[0_28px_70px_rgba(0,0,0,0.62)]"
      >
        <header className="flex items-start justify-between gap-4 pb-5 border-b border-cp-border dark:border-cp-dark-border">
          <div className="flex items-center gap-4 min-w-0">
            <WebsiteIcon
              directUrl={entry.logoDirectUrl}
              faviconUrl={entry.faviconUrl}
              name={entry.name}
              sizeClass="w-14 h-14"
              lazy={false}
            />
            <div className="flex flex-col gap-1 min-w-0">
              <h2
                id="cp-modal-title"
                className={`latin-isolate text-[20px] leading-[26px] font-semibold tracking-[-0.015em] text-cp-text dark:text-cp-dark-text truncate ${
                  isRtl ? 'text-right' : 'text-left'
                }`}
              >
                {entry.name}
              </h2>
              <a
                href={entry.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[14px] leading-[20px] font-semibold text-cp-primary-container dark:text-cp-dark-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary rounded-sm w-fit whitespace-nowrap shrink-0"
              >
                <span>{text.visitLabel}</span>
                <VisitIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              aria-pressed={bookmarked}
              aria-label={bookmarked ? text.unsaveSiteAria(entry.name) : text.saveSiteAria(entry.name)}
              onClick={() => onToggleBookmark(entry.url)}
              className={`inline-flex items-center justify-center w-9 h-9 rounded-full transition-[background-color,color] duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary ${
                bookmarked
                  ? 'text-cp-primary-container dark:text-cp-dark-primary bg-cp-surface-low dark:bg-cp-dark-surface-low hover:bg-cp-surface-hover dark:hover:bg-cp-dark-surface-hover'
                  : 'text-cp-text-muted dark:text-cp-dark-text-muted hover:text-cp-text dark:hover:text-cp-dark-text hover:bg-cp-surface-low dark:hover:bg-cp-dark-surface-hover'
              }`}
            >
              <Bookmark
                className={`w-[19px] h-[19px] ${bookmarked ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
            </button>

            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label={text.closeModalAria}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full text-cp-text-muted dark:text-cp-dark-text-muted hover:text-cp-text dark:hover:text-cp-dark-text hover:bg-cp-surface-low dark:hover:bg-cp-dark-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary transition-[background-color,color] duration-150 ease-out shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </header>

        <div id="cp-modal-desc" className="pt-5 flex flex-col gap-5">
          <p
            className={`text-[15px] text-cp-text-muted dark:text-cp-dark-text-muted text-pretty ${
              isRtl ? 'leading-[27px] text-right' : 'leading-[24px] text-left'
            }`}
          >
            {description}
          </p>

          {/* Subtle metadata badges for Columns E, F (if not None), G in EN / H, I (if not None), J in AR */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {category1 && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[12px] leading-[16px] font-medium bg-cp-surface-low dark:bg-cp-dark-surface-low text-cp-secondary dark:text-cp-dark-secondary border border-cp-border/80 dark:border-cp-dark-border">
                {category1}
              </span>
            )}
            {category2 && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[12px] leading-[16px] font-medium bg-cp-surface-low dark:bg-cp-dark-surface-low text-cp-text-muted dark:text-cp-dark-text-muted border border-cp-border/80 dark:border-cp-dark-border">
                {category2}
              </span>
            )}
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-md text-[12px] leading-[16px] font-medium border ${
                entry.isAI
                  ? 'bg-cp-tertiary-soft dark:bg-cp-dark-tertiary-soft text-cp-tertiary dark:text-cp-dark-tertiary border-cp-tertiary/20 dark:border-cp-dark-tertiary/30'
                  : 'bg-cp-bg dark:bg-cp-dark-bg text-cp-text-muted dark:text-cp-dark-text-muted border-cp-border/80 dark:border-cp-dark-border'
              }`}
            >
              {aiLabel}
            </span>
            {pricingLabel && (
              <span
                className={`inline-flex items-center px-2.5 py-1 rounded-md text-[12px] leading-[16px] font-medium border ${getPricingBadgeClasses(
                  entry.pricingTier
                )}`}
              >
                {pricingLabel}
              </span>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
