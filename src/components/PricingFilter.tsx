import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Tag } from 'lucide-react';
import { UI_TEXT, type Language } from '../config/constants';
import type { PricingFilter as PricingFilterValue } from '../utils/directoryParser';

interface PricingFilterProps {
  value: PricingFilterValue;
  lang: Language;
  onChange: (value: PricingFilterValue) => void;
}

const OPTIONS: PricingFilterValue[] = ['all', 'free', 'paid', 'free-and-paid'];

export function PricingFilter({ value, lang, onChange }: PricingFilterProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const text = UI_TEXT[lang];
  const isActive = value !== 'all';
  const currentLabel = isActive ? text.pricingOptions[value] : text.pricingLabel;

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${text.pricingAria}: ${text.pricingOptions[value]}`}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center justify-center gap-1.5 px-3 h-9 rounded-full text-[12px] leading-none font-semibold border whitespace-nowrap shrink-0 transition-[background-color,color,border-color,box-shadow] duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary ${
          isActive
            ? 'bg-cp-primary text-white border-cp-primary shadow-sm dark:bg-cp-dark-primary-container dark:text-white dark:border-cp-dark-primary-container'
            : 'bg-cp-card dark:bg-cp-dark-card text-cp-text-muted dark:text-cp-dark-text-muted border-cp-border dark:border-cp-dark-border hover:text-cp-text dark:hover:text-cp-dark-text hover:border-cp-border-strong dark:hover:border-cp-dark-border-strong'
        }`}
      >
        <Tag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{currentLabel}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ease-out ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={text.pricingAria}
          className="absolute top-full mt-2 end-0 z-40 min-w-[168px] p-1.5 rounded-xl bg-cp-card dark:bg-cp-dark-card border border-cp-border dark:border-cp-dark-border shadow-[0_12px_32px_rgba(13,17,26,0.12)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.55)]"
        >
          {OPTIONS.map((option) => {
            const selected = option === value;
            return (
              <li key={option} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-[13px] leading-[18px] whitespace-nowrap transition-colors duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary ${
                    selected
                      ? 'bg-cp-surface-low dark:bg-cp-dark-surface-low text-cp-primary dark:text-cp-dark-primary font-semibold'
                      : 'text-cp-text dark:text-cp-dark-text hover:bg-cp-surface-low/80 dark:hover:bg-cp-dark-surface-hover font-medium'
                  }`}
                >
                  <span>{text.pricingOptions[option]}</span>
                  {selected && (
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
