import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDownZA,
  ArrowUpAZ,
  ArrowUpDown,
  Bookmark,
  Moon,
  RefreshCw,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  AD_CONFIG,
  DEFAULT_CATEGORIES,
  PAGE_CHUNK_SIZE,
  UI_TEXT,
  type AppView,
  type CategoryDefinition,
  type Language,
} from './config/constants';
import { useDirectoryData } from './hooks/useDirectoryData';
import { useBookmarks } from './hooks/useBookmarks';
import type {
  DirectoryEntry,
  PricingFilter as PricingFilterValue,
} from './utils/directoryParser';
import { BrandMark } from './components/BrandMark';
import { DirectoryCard } from './components/DirectoryCard';
import { WebsiteModal } from './components/WebsiteModal';
import { SuggestionsPage, normalizeDomain } from './components/SuggestionsPage';
import { AdSlot } from './components/AdSlot';
import { Footer } from './components/Footer';
import { PricingFilter } from './components/PricingFilter';

const STORAGE_LANG_KEY = 'compass-pulse-lang';
const STORAGE_THEME_KEY = 'compass-pulse-theme';

const IGNORED_EXTRA_CATEGORIES = new Set([
  'unknown',
  'غير معروف',
  'none',
  'لا شيء',
  '0',
  '10000a',
  '0d',
]);

function getStoredLang(): Language {
  try {
    const val = window.localStorage.getItem(STORAGE_LANG_KEY);
    if (val === 'ar' || val === 'en') return val;
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

function getStoredDark(): boolean {
  try {
    const val = window.localStorage.getItem(STORAGE_THEME_KEY);
    if (val === 'dark') return true;
    if (val === 'light') return false;
  } catch {
    // Ignore storage access errors
  }
  return false;
}

function normalizeCategoryKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export default function App() {
  const { entries, loading, refreshing, sourceMode, errorMessage, refresh } = useDirectoryData();
  const { bookmarkedCount, isBookmarked, toggleBookmark } = useBookmarks();

  const [view, setView] = useState<AppView>('directory');
  const [lang, setLang] = useState<Language>(getStoredLang);
  const [isDark, setIsDark] = useState<boolean>(getStoredDark);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [aiOnly, setAiOnly] = useState<boolean>(false);
  const [savedOnly, setSavedOnly] = useState<boolean>(false);
  const [pricingFilter, setPricingFilter] = useState<PricingFilterValue>('all');
  const [sortOrder, setSortOrder] = useState<'default' | 'asc' | 'desc'>('default');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleLimit, setVisibleLimit] = useState<number>(PAGE_CHUNK_SIZE);
  const [activeEntry, setActiveEntry] = useState<DirectoryEntry | null>(null);
  const [headerOffset, setHeaderOffset] = useState<number>(172);

  const headerRef = useRef<HTMLElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const deferredSearch = useDeferredValue(searchQuery);
  const text = UI_TEXT[lang];
  const isRtl = lang === 'ar';

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const updateOffset = () => {
      setHeaderOffset(Math.ceil(el.getBoundingClientRect().height) + 20);
    };

    updateOffset();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateOffset);
    observer.observe(el);
    return () => observer.disconnect();
  }, [view]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', text.dir);
    try {
      window.localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // Ignore storage access errors
    }
  }, [lang, text.dir]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage access errors
    }
  }, [isDark]);

  // Reset pagination chunk whenever active filters or sort order change
  useEffect(() => {
    setVisibleLimit(PAGE_CHUNK_SIZE);
  }, [selectedCategoryId, aiOnly, savedOnly, pricingFilter, sortOrder, deferredSearch]);

  // Precompute normalized domains for fast gentle duplicate hints on Suggestions page
  const existingDomains = useMemo(() => {
    const set = new Set<string>();
    for (const entry of entries) {
      const domain = normalizeDomain(entry.url);
      if (domain) set.add(domain);
    }
    return set;
  }, [entries]);

  // Build category pills from the 10 curated categories + any valid extra categories from live sheet
  const categories = useMemo<CategoryDefinition[]>(() => {
    const knownEn = new Set(DEFAULT_CATEGORIES.map((c) => normalizeCategoryKey(c.en)));
    const knownAr = new Set(DEFAULT_CATEGORIES.map((c) => normalizeCategoryKey(c.ar)));
    const extras: CategoryDefinition[] = [];
    const seenExtraKeys = new Set<string>();

    for (const entry of entries) {
      const pairs: Array<[string, string]> = [
        [entry.category1En, entry.category1Ar],
        [entry.category2En, entry.category2Ar],
      ];

      for (const [enVal, arVal] of pairs) {
        const cleanEn = enVal.trim();
        const cleanAr = arVal.trim();
        if (!cleanEn && !cleanAr) continue;

        const normEn = normalizeCategoryKey(cleanEn);
        const normAr = normalizeCategoryKey(cleanAr);
        if (
          (normEn && (knownEn.has(normEn) || IGNORED_EXTRA_CATEGORIES.has(normEn))) ||
          (normAr && (knownAr.has(normAr) || IGNORED_EXTRA_CATEGORIES.has(normAr)))
        ) {
          continue;
        }

        const extraId = `custom:${normEn || normAr}`;
        if (!seenExtraKeys.has(extraId)) {
          seenExtraKeys.add(extraId);
          extras.push({
            id: extraId,
            en: cleanEn || cleanAr,
            ar: cleanAr || cleanEn,
          });
        }
      }
    }

    return [...DEFAULT_CATEGORIES, ...extras];
  }, [entries]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId) ?? DEFAULT_CATEGORIES[0],
    [categories, selectedCategoryId]
  );

  // Fast memoized filtering and sorting across ~950+ entries
  const filteredEntries = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();
    const matchAllCategories = activeCategory.id === 'all';
    const targetEn = normalizeCategoryKey(activeCategory.en);
    const targetAr = normalizeCategoryKey(activeCategory.ar);

    const matched = entries.filter((entry) => {
      if (savedOnly && !isBookmarked(entry.url)) return false;
      if (aiOnly && !entry.isAI) return false;
      if (pricingFilter !== 'all' && entry.pricingTier !== pricingFilter) return false;

      if (!matchAllCategories) {
        const c1En = normalizeCategoryKey(entry.category1En);
        const c2En = normalizeCategoryKey(entry.category2En);
        const c1Ar = normalizeCategoryKey(entry.category1Ar);
        const c2Ar = normalizeCategoryKey(entry.category2Ar);

        const matchesCategory =
          (targetEn && (c1En === targetEn || c2En === targetEn)) ||
          (targetAr && (c1Ar === targetAr || c2Ar === targetAr));

        if (!matchesCategory) return false;
      }

      if (query && !entry.searchText.includes(query)) {
        return false;
      }

      return true;
    });

    if (sortOrder === 'default') {
      return matched;
    }

    return [...matched].sort((a, b) => {
      const cmp = a.name.localeCompare(b.name, 'en', { sensitivity: 'base', numeric: true });
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [entries, savedOnly, isBookmarked, aiOnly, pricingFilter, activeCategory, deferredSearch, sortOrder]);

  const visibleEntries = useMemo(
    () => filteredEntries.slice(0, visibleLimit),
    [filteredEntries, visibleLimit]
  );

  const hasMore = visibleEntries.length < filteredEntries.length;

  const handleOpenModal = useCallback((entry: DirectoryEntry, triggerEl: HTMLElement) => {
    lastTriggerRef.current = triggerEl;
    setActiveEntry(entry);
  }, []);

  const handleCloseModal = useCallback(() => {
    setActiveEntry(null);
    const trigger = lastTriggerRef.current;
    if (trigger) {
      window.requestAnimationFrame(() => trigger.focus());
    }
  }, []);

  const handleResetFilters = useCallback(() => {
    setSelectedCategoryId('all');
    setAiOnly(false);
    setSavedOnly(false);
    setPricingFilter('all');
    setSortOrder('default');
    setSearchQuery('');
  }, []);

  const handleCycleSort = useCallback(() => {
    setSortOrder((prev) => (prev === 'default' ? 'asc' : prev === 'asc' ? 'desc' : 'default'));
  }, []);

  const switchView = useCallback((nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen w-full flex flex-col bg-cp-bg dark:bg-cp-dark-bg text-cp-text dark:text-cp-dark-text transition-[background-color,color] duration-150 ease-out">
      {/* Top Bar */}
      <header
        ref={headerRef}
        className="sticky top-0 z-30 bg-cp-bg/92 dark:bg-cp-dark-bg/92 backdrop-blur-md border-b border-cp-border/80 dark:border-cp-dark-border/80"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col gap-3">
          {/* Primary row: Brand (far left in LTR / far right in RTL) + Nav + Controls */}
          <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-3">
            <a
              href="#top"
              onClick={(event) => {
                event.preventDefault();
                setView('directory');
                handleResetFilters();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary rounded-lg shrink-0"
            >
              <BrandMark />
            </a>

            {/* Primary View Switch (Directory | Suggestions) */}
            <nav
              aria-label={text.navAria}
              className="order-3 sm:order-2 flex items-center gap-1 p-1 h-9 rounded-full bg-cp-surface-low dark:bg-cp-dark-surface-low border border-cp-border dark:border-cp-dark-border shrink-0"
            >
              <button
                type="button"
                aria-current={view === 'directory' ? 'page' : undefined}
                onClick={() => switchView('directory')}
                className={`px-3 h-full rounded-full text-[12.5px] font-semibold whitespace-nowrap shrink-0 transition-[background-color,color,box-shadow] duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary ${
                  view === 'directory'
                    ? 'bg-cp-card dark:bg-cp-dark-surface-hover text-cp-primary dark:text-cp-dark-text shadow-sm'
                    : 'text-cp-text-muted dark:text-cp-dark-text-muted hover:text-cp-text dark:hover:text-cp-dark-text'
                }`}
              >
                {text.navDirectory}
              </button>
              <button
                type="button"
                aria-current={view === 'suggestions' ? 'page' : undefined}
                onClick={() => switchView('suggestions')}
                className={`px-3 h-full rounded-full text-[12.5px] font-semibold whitespace-nowrap shrink-0 transition-[background-color,color,box-shadow] duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary ${
                  view === 'suggestions'
                    ? 'bg-cp-card dark:bg-cp-dark-surface-hover text-cp-primary dark:text-cp-dark-text shadow-sm'
                    : 'text-cp-text-muted dark:text-cp-dark-text-muted hover:text-cp-text dark:hover:text-cp-dark-text'
                }`}
              >
                {text.navSuggestions}
              </button>
            </nav>

            {/* Right Controls: EN/AR + Light/Dark */}
            <div className="order-2 sm:order-3 flex items-center gap-2 shrink-0">
              {view === 'directory' && (
                <button
                  type="button"
                  onClick={refresh}
                  disabled={loading || refreshing}
                  aria-label={text.refreshAria}
                  className="inline-flex items-center justify-center gap-1.5 px-3 h-9 rounded-full bg-cp-card dark:bg-cp-dark-card border border-cp-border dark:border-cp-dark-border text-[12px] leading-none font-semibold text-cp-text-muted dark:text-cp-dark-text-muted hover:text-cp-text dark:hover:text-cp-dark-text hover:bg-cp-surface-low dark:hover:bg-cp-dark-surface-hover disabled:opacity-60 disabled:cursor-wait shadow-[0_1px_2px_rgba(19,24,38,0.03)] transition-[background-color,color,border-color,opacity] duration-150 ease-out whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 shrink-0 ${refreshing || loading ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">
                    {refreshing || loading ? text.refreshingLabel : text.refreshLabel}
                  </span>
                </button>
              )}

              <div
                role="group"
                aria-label={text.langGroupAria}
                className="inline-flex items-center p-0.5 h-9 rounded-full bg-cp-surface-low dark:bg-cp-dark-surface-low border border-cp-border dark:border-cp-dark-border shrink-0"
              >
                <button
                  type="button"
                  aria-pressed={lang === 'en'}
                  onClick={() => setLang('en')}
                  className={`px-2.5 h-full rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 transition-[background-color,color,box-shadow] duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary ${
                    lang === 'en'
                      ? 'bg-cp-card dark:bg-cp-dark-surface-hover text-cp-primary dark:text-cp-dark-text shadow-sm'
                      : 'text-cp-text-muted dark:text-cp-dark-text-muted hover:text-cp-text dark:hover:text-cp-dark-text'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  aria-pressed={lang === 'ar'}
                  onClick={() => setLang('ar')}
                  className={`px-2.5 h-full rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 transition-[background-color,color,box-shadow] duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary ${
                    lang === 'ar'
                      ? 'bg-cp-card dark:bg-cp-dark-surface-hover text-cp-primary dark:text-cp-dark-text shadow-sm'
                      : 'text-cp-text-muted dark:text-cp-dark-text-muted hover:text-cp-text dark:hover:text-cp-dark-text'
                  }`}
                >
                  AR
                </button>
              </div>

              <button
                type="button"
                aria-pressed={isDark}
                aria-label={isDark ? text.lightAria : text.darkAria}
                onClick={() => setIsDark((prev) => !prev)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-cp-card dark:bg-cp-dark-card border border-cp-border dark:border-cp-dark-border text-cp-text-muted dark:text-cp-dark-text-muted hover:text-cp-text dark:hover:text-cp-dark-text hover:bg-cp-surface-low dark:hover:bg-cp-dark-surface-hover shadow-[0_1px_2px_rgba(19,24,38,0.03)] transition-[background-color,color,border-color] duration-150 ease-out shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary"
              >
                {isDark ? (
                  <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
                ) : (
                  <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Directory Controls Row (Search, Saved, AI Only + Category Pills) */}
          {view === 'directory' && (
            <>
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                <div className="relative flex-1 min-w-[200px]">
                  <Search
                    className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-cp-text-muted dark:text-cp-dark-text-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    aria-label={text.searchAria}
                    placeholder={text.searchPlaceholder}
                    className="w-full ps-10 pe-9 py-2 rounded-xl bg-cp-card dark:bg-cp-dark-card border border-cp-border dark:border-cp-dark-border text-[14px] leading-[20px] text-cp-text dark:text-cp-dark-text placeholder:text-cp-text-muted/80 dark:placeholder:text-cp-dark-text-muted/80 shadow-[0_1px_3px_rgba(19,24,38,0.03)] focus:outline-none focus:border-cp-primary-container dark:focus:border-cp-dark-primary focus:ring-2 focus:ring-cp-primary-container/18 dark:focus:ring-cp-dark-primary/20 transition-[border-color,box-shadow,background-color] duration-150 ease-out"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label={text.clearSearchAria}
                      className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-cp-text-muted dark:text-cp-dark-text-muted hover:text-cp-text dark:hover:text-cp-dark-text cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:shrink-0">
                  <button
                    type="button"
                    aria-pressed={savedOnly}
                    aria-label={text.savedFilterAria}
                    onClick={() => setSavedOnly((prev) => !prev)}
                    className={`inline-flex items-center justify-center gap-1.5 px-3.5 h-9 rounded-full text-[12px] leading-none font-semibold border whitespace-nowrap shrink-0 transition-[background-color,color,border-color,box-shadow] duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary ${
                      savedOnly
                        ? 'bg-cp-primary-container text-white border-cp-primary-container shadow-sm dark:bg-cp-dark-primary-container dark:text-white dark:border-cp-dark-primary-container'
                        : 'bg-cp-card dark:bg-cp-dark-card text-cp-text-muted dark:text-cp-dark-text-muted border-cp-border dark:border-cp-dark-border hover:text-cp-text dark:hover:text-cp-dark-text hover:border-cp-border-strong dark:hover:border-cp-dark-border-strong'
                    }`}
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 shrink-0 ${savedOnly ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{text.savedLabel}</span>
                    {bookmarkedCount > 0 && (
                      <span className="tabular-nums opacity-90">{bookmarkedCount}</span>
                    )}
                  </button>

                  <button
                    type="button"
                    aria-pressed={aiOnly}
                    aria-label={text.aiOnlyAria}
                    onClick={() => setAiOnly((prev) => !prev)}
                    className={`inline-flex items-center justify-center px-3.5 h-9 rounded-full text-[12px] leading-none font-semibold border whitespace-nowrap shrink-0 transition-[background-color,color,border-color,box-shadow] duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary ${
                      aiOnly
                        ? 'bg-cp-tertiary text-white border-cp-tertiary shadow-sm dark:bg-cp-dark-tertiary dark:text-[#2a0f04] dark:border-cp-dark-tertiary'
                        : 'bg-cp-card dark:bg-cp-dark-card text-cp-text-muted dark:text-cp-dark-text-muted border-cp-border dark:border-cp-dark-border hover:text-cp-text dark:hover:text-cp-dark-text hover:border-cp-border-strong dark:hover:border-cp-dark-border-strong'
                    }`}
                  >
                    {text.aiOnlyLabel}
                  </button>

                  <PricingFilter
                    value={pricingFilter}
                    lang={lang}
                    onChange={setPricingFilter}
                  />

                  <button
                    type="button"
                    aria-pressed={sortOrder !== 'default'}
                    aria-label={`${text.sortAria}: ${
                      sortOrder === 'asc'
                        ? text.sortAsc
                        : sortOrder === 'desc'
                          ? text.sortDesc
                          : text.sortDefault
                    }`}
                    onClick={handleCycleSort}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 h-9 rounded-full text-[12px] leading-none font-semibold border whitespace-nowrap shrink-0 transition-[background-color,color,border-color,box-shadow] duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary ${
                      sortOrder !== 'default'
                        ? 'bg-cp-primary text-white border-cp-primary shadow-sm dark:bg-cp-dark-primary-container dark:text-white dark:border-cp-dark-primary-container'
                        : 'bg-cp-card dark:bg-cp-dark-card text-cp-text-muted dark:text-cp-dark-text-muted border-cp-border dark:border-cp-dark-border hover:text-cp-text dark:hover:text-cp-dark-text hover:border-cp-border-strong dark:hover:border-cp-dark-border-strong'
                    }`}
                  >
                    {sortOrder === 'asc' ? (
                      <ArrowUpAZ className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : sortOrder === 'desc' ? (
                      <ArrowDownZA className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <ArrowUpDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span className={sortOrder === 'default' ? '' : 'latin-isolate'}>
                      {sortOrder === 'asc'
                        ? text.sortAsc
                        : sortOrder === 'desc'
                          ? text.sortDesc
                          : text.sortDefault}
                    </span>
                  </button>
                </div>
              </div>

              {/* Horizontally scrollable Category Filter Pills */}
              <nav aria-label={text.categoriesAria} className="cp-pill-scroll w-full overflow-x-auto pb-1">
                <div className="flex items-center gap-2 w-max">
                  {categories.map((category) => {
                    const isSelected = category.id === selectedCategoryId;
                    return (
                      <button
                        key={category.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedCategoryId(category.id)}
                        className={`px-3.5 py-1.5 rounded-full text-[12.5px] leading-[16px] font-medium border whitespace-nowrap shrink-0 transition-[background-color,color,border-color,box-shadow] duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary ${
                          isSelected
                            ? 'bg-cp-primary dark:bg-cp-dark-primary-container text-white border-transparent shadow-sm'
                            : 'bg-cp-card dark:bg-cp-dark-card text-cp-text-muted dark:text-cp-dark-text-muted border-cp-border dark:border-cp-dark-border hover:text-cp-text dark:hover:text-cp-dark-text hover:border-cp-border-strong dark:hover:border-cp-dark-border-strong'
                        }`}
                      >
                        {category[lang]}
                      </button>
                    );
                  })}
                </div>
              </nav>
            </>
          )}
        </div>
      </header>

      {/* Centered Content Shell with Optional Desktop Outer-Gutter Skyscraper Ad Rails (xl >= 1280px) */}
      <div className="w-full max-w-[1620px] mx-auto px-4 sm:px-6 flex-1 flex justify-center items-start gap-6">
        {AD_CONFIG.enabled && AD_CONFIG.showLeftRail && (
          <aside
            aria-label={text.adSlotAria}
            style={{ top: `${headerOffset}px` }}
            className="hidden xl:flex flex-col items-center shrink-0 self-start sticky pt-2 pb-6"
          >
            <AdSlot
              variant="skyscraper"
              slotId={AD_CONFIG.slotIds.leftRail}
              lang={lang}
            />
          </aside>
        )}

        {/* Main Content */}
        <main
          id="top"
          className="w-full max-w-6xl min-w-0 flex-1 py-6 sm:py-8 flex flex-col gap-5"
        >
        {view === 'suggestions' ? (
          <SuggestionsPage
            lang={lang}
            existingDomains={existingDomains}
            onBack={() => switchView('directory')}
          />
        ) : (
          <>
            {/* Error Banner when live Google Sheet fails or returns 0 rows */}
            {sourceMode === 'error' && !loading && (
              <div
                role="alert"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 rounded-2xl bg-red-50 dark:bg-red-950/35 border border-red-200 dark:border-red-900/70 text-red-900 dark:text-red-100"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600 dark:text-red-400" aria-hidden="true" />
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <p className="text-[14.5px] font-semibold">{text.errorTitle}</p>
                    <p className="text-[13px] text-red-800/90 dark:text-red-200/90 break-words">
                      {errorMessage ?? text.errorNoRows}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={refresh}
                  disabled={refreshing}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-semibold bg-red-700 hover:bg-red-800 text-white dark:bg-red-600 dark:hover:bg-red-500 disabled:opacity-60 transition-colors duration-150 shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{text.retryLabel}</span>
                </button>
              </div>
            )}

            {/* Result count row */}
            {!loading && sourceMode !== 'error' && (
              <div className="flex items-center justify-between gap-4 text-[13px] text-cp-text-muted dark:text-cp-dark-text-muted tabular-nums">
                <span>
                  {hasMore
                    ? text.showingCount(visibleEntries.length, filteredEntries.length)
                    : text.totalCount(filteredEntries.length)}
                </span>
                {sourceMode === 'sample' && (
                  <span className="text-[12px] text-cp-text-muted/85 dark:text-cp-dark-text-muted/85 hidden sm:inline">
                    {text.sampleNotice}
                  </span>
                )}
              </div>
            )}

            {/* Loading Skeleton */}
            {loading ? (
              <div
                aria-label={text.loadingLabel}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
              >
                {Array.from({ length: 9 }).map((_, index) => (
                  <div
                    key={index}
                    className="rounded-2xl bg-cp-card dark:bg-cp-dark-card border border-cp-border dark:border-cp-dark-border p-5 flex flex-col gap-3.5 animate-pulse"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-xl bg-cp-surface-low dark:bg-cp-dark-surface-low shrink-0" />
                      <div className="h-4 w-32 rounded bg-cp-surface-low dark:bg-cp-dark-surface-low" />
                    </div>
                    <div className="space-y-2">
                      <div className="h-3.5 w-full rounded bg-cp-surface-low dark:bg-cp-dark-surface-low" />
                      <div className="h-3.5 w-4/5 rounded bg-cp-surface-low dark:bg-cp-dark-surface-low" />
                    </div>
                  </div>
                ))}
              </div>
            ) : sourceMode === 'error' ? null : visibleEntries.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 items-stretch">
                  {visibleEntries.map((entry) => (
                    <DirectoryCard
                      key={entry.id}
                      entry={entry}
                      lang={lang}
                      bookmarked={isBookmarked(entry.url)}
                      onToggleBookmark={toggleBookmark}
                      onSelect={handleOpenModal}
                    />
                  ))}
                </div>

                {/* Chunked Load More Control */}
                {hasMore && (
                  <div className="pt-4 pb-2 flex flex-col items-center gap-2">
                    <p className="text-[12.5px] text-cp-text-muted dark:text-cp-dark-text-muted tabular-nums">
                      {text.showingCount(visibleEntries.length, filteredEntries.length)}
                    </p>
                    <button
                      type="button"
                      onClick={() => setVisibleLimit((prev) => prev + PAGE_CHUNK_SIZE)}
                      className="px-6 py-2.5 rounded-full text-[13.5px] font-semibold bg-cp-card dark:bg-cp-dark-card text-cp-primary dark:text-cp-dark-primary border border-cp-border-strong dark:border-cp-dark-border-strong hover:bg-cp-surface-low dark:hover:bg-cp-dark-surface-hover shadow-[0_1px_4px_rgba(19,24,38,0.04)] transition-[background-color,color,border-color] duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary"
                    >
                      {text.loadMore}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="py-16 px-4 text-center flex flex-col items-center gap-3">
                <p className="text-[17px] font-semibold text-cp-text dark:text-cp-dark-text">
                  {savedOnly && bookmarkedCount === 0 ? text.emptySavedTitle : text.emptyTitle}
                </p>
                <p className="text-[14px] text-cp-text-muted dark:text-cp-dark-text-muted max-w-md text-pretty">
                  {savedOnly && bookmarkedCount === 0 ? text.emptySavedHint : text.emptyHint}
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className={`mt-1 px-5 py-2 rounded-full text-[13px] font-semibold bg-cp-primary dark:bg-cp-dark-primary-container text-white hover:opacity-92 transition-opacity duration-150 cursor-pointer ${
                    isRtl ? 'tracking-normal' : ''
                  }`}
                >
                  {text.resetFilters}
                </button>
              </div>
            )}

            {/* Single Responsive Banner Slot for Mobile & Tablet (< 1280px) */}
            {!loading && sourceMode !== 'error' && AD_CONFIG.enabled && AD_CONFIG.showResponsiveBanner && (
              <div className="xl:hidden pt-4 pb-2">
                <AdSlot
                  variant="banner"
                  slotId={AD_CONFIG.slotIds.responsiveBanner}
                  lang={lang}
                />
              </div>
            )}
          </>
        )}
        </main>

        {AD_CONFIG.enabled && AD_CONFIG.showRightRail && (
          <aside
            aria-label={text.adSlotAria}
            style={{ top: `${headerOffset}px` }}
            className="hidden xl:flex flex-col items-center shrink-0 self-start sticky pt-2 pb-6"
          >
            <AdSlot
              variant="skyscraper"
              slotId={AD_CONFIG.slotIds.rightRail}
              lang={lang}
            />
          </aside>
        )}
      </div>

      {/* Footer */}
      <Footer
        lang={lang}
        activeView={view}
        onNavigate={switchView}
        onBackToTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      {/* Website Detail Modal */}
      <WebsiteModal
        entry={activeEntry}
        lang={lang}
        bookmarked={activeEntry ? isBookmarked(activeEntry.url) : false}
        onToggleBookmark={toggleBookmark}
        onClose={handleCloseModal}
      />
    </div>
  );
}
