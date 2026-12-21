import { Mail } from 'lucide-react';
import type { AppView, Language } from '../config/constants';
import { BrandMark } from './BrandMark';

interface FooterProps {
  lang: Language;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onBackToTop: () => void;
}

const FOOTER_COPY = {
  en: {
    tagline: 'A curated directory of useful websites and everyday tools.',
    navHeading: 'Navigation',
    navAria: 'Footer navigation',
    directory: 'Directory',
    suggestions: 'Suggestions',
    backToTop: 'Back to Top',
    contactHeading: 'Contact Us',
    contactAria: 'Send an email to Compass Pulse',
  },
  ar: {
    tagline: 'دليل منتقى لأفضل المواقع والأدوات المفيدة يومياً.',
    navHeading: 'التنقل السريع',
    navAria: 'روابط التذييل',
    directory: 'الدليل',
    suggestions: 'الاقتراحات',
    backToTop: 'العودة للأعلى',
    contactHeading: 'تواصل معنا',
    contactAria: 'إرسال بريد إلكتروني إلى Compass Pulse',
  },
} as const;

export function Footer({ lang, activeView, onNavigate, onBackToTop }: FooterProps) {
  const copy = FOOTER_COPY[lang];

  const linkClass = (isActive: boolean) =>
    `text-[14px] leading-6 transition-colors duration-150 ease-out whitespace-nowrap w-fit rounded-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary ${
      isActive
        ? 'font-semibold text-cp-primary dark:text-cp-dark-primary'
        : 'text-cp-text-muted dark:text-cp-dark-text-muted hover:text-cp-primary dark:hover:text-cp-dark-primary'
    }`;

  return (
    <footer className="w-full border-t border-cp-border/80 dark:border-cp-dark-border/80 bg-cp-surface-low/45 dark:bg-cp-dark-card/45 text-cp-text dark:text-cp-dark-text">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-10 sm:py-12 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-start">
          {/* Brand block */}
          <div className="md:col-span-5 flex flex-col gap-3.5">
            <a
              href="#top"
              onClick={(event) => {
                event.preventDefault();
                if (activeView !== 'directory') {
                  onNavigate('directory');
                } else {
                  onBackToTop();
                }
              }}
              className="w-fit rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary"
            >
              <BrandMark />
            </a>
            <p className="text-[14px] leading-relaxed text-cp-text-muted dark:text-cp-dark-text-muted max-w-sm">
              {copy.tagline}
            </p>
          </div>

          {/* Quick navigation */}
          <nav aria-label={copy.navAria} className="md:col-span-3 flex flex-col gap-3">
            <h2 className="text-[13.5px] font-semibold text-cp-text dark:text-cp-dark-text">
              {copy.navHeading}
            </h2>
            <ul className="flex flex-col gap-2">
              <li>
                <a
                  href="#top"
                  aria-current={activeView === 'directory' ? 'page' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate('directory');
                  }}
                  className={linkClass(activeView === 'directory')}
                >
                  {copy.directory}
                </a>
              </li>
              <li>
                <a
                  href="#suggestions"
                  aria-current={activeView === 'suggestions' ? 'page' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate('suggestions');
                  }}
                  className={linkClass(activeView === 'suggestions')}
                >
                  {copy.suggestions}
                </a>
              </li>
              <li>
                <a
                  href="#top"
                  onClick={(event) => {
                    event.preventDefault();
                    onBackToTop();
                  }}
                  className={linkClass(false)}
                >
                  {copy.backToTop}
                </a>
              </li>
            </ul>
          </nav>

          {/* Contact section */}
          <div className="md:col-span-4 flex flex-col gap-3">
            <h2 className="text-[13.5px] font-semibold text-cp-text dark:text-cp-dark-text">
              {copy.contactHeading}
            </h2>
            <a
              href="mailto:compasspulse52@gmail.com"
              aria-label={copy.contactAria}
              className="group inline-flex items-center gap-2.5 w-fit text-[14px] leading-6 text-cp-text-muted dark:text-cp-dark-text-muted hover:text-cp-primary dark:hover:text-cp-dark-primary transition-colors duration-150 ease-out rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary"
            >
              <Mail
                className="w-4 h-4 shrink-0 text-cp-secondary dark:text-cp-dark-secondary group-hover:text-cp-primary dark:group-hover:text-cp-dark-primary transition-colors duration-150 ease-out"
                aria-hidden="true"
              />
              <span className="latin-isolate group-hover:underline underline-offset-4">
                compasspulse@gmail.com
              </span>
            </a>
          </div>
        </div>

        {/* Copyright bar */}
        <div className="border-t border-cp-border/80 dark:border-cp-dark-border/80 py-5 flex items-center justify-between gap-4">
          <p className="latin-isolate text-[13px] text-cp-text-muted dark:text-cp-dark-text-muted">
            © 2026 Compass Pulse. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
