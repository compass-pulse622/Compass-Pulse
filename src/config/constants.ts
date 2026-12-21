/**
 * Compass Pulse configuration & constants.
 *
 * Published Google Sheet CSV URL (Columns A to J).
 */
export const SHEET_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vSh7xvB3YQhoNyzvKtRSc8XefSND7jO1Ejh_62lscxMXcPMuEhPvaSq1os7fg4kMWhm3qY45sL62AsG/pub?gid=0&single=true&output=csv';

/**
 * Configurable Google Apps Script Web App URL for submitting website suggestions
 * into the isolated "suggestions" tab of the same Google Sheet.
 * Leave empty until you deploy apps-script/suggestions_webapp.gs as a Web App.
 */
export const SUGGESTIONS_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbxOJiYKbILcLWstMDO4HWkYCB8Ce46gUrpbigIVSartwcVYidZu63viPP05_4bkj7OTCw/exec';

/**
 * Client-side anti-spam cooldown (in seconds) between consecutive submissions.
 */
export const SUGGESTION_COOLDOWN_SECONDS = 20;

/**
 * Brand logo served from /public, resolved against Vite's BASE_URL for GitHub Pages compatibility.
 * Falls back to an inline SVG emblem only if <img> errors.
 */
const APP_BASE_URL =
  typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
    ? import.meta.env.BASE_URL
    : '/';
export const BRAND_LOGO_PATH = `${APP_BASE_URL.replace(/\/+$/, '')}/assets/aistudio/Compass_Pulse_logo_830d72e8.jpeg`;

/**
 * Number of directory cards rendered per chunk for smooth performance on 950+ rows.
 */
export const PAGE_CHUNK_SIZE = 36;

/**
 * Optional ad placement configuration.
 * Set enabled to false to remove all ad rails and banners with zero layout footprint.
 * Set showPlaceholderWhenUnfilled to false to collapse empty slots when no network fills.
 */
export const AD_CONFIG = {
  enabled: true,
  showLeftRail: true,
  showRightRail: true,
  showResponsiveBanner: true,
  showPlaceholderWhenUnfilled: true,
  adClient: '',
  slotIds: {
    leftRail: 'compass-pulse-left-rail',
    rightRail: 'compass-pulse-right-rail',
    responsiveBanner: 'compass-pulse-responsive-banner',
  },
} as const;

/**
 * Exact Google Sheet column header names (Columns A to J) with fallback index mapping.
 */
export const SHEET_COLUMNS = {
  logo: { index: 0, headers: ['logo', 'icon', 'image', 'thumbnail', 'الشعار'] },
  url: { index: 1, headers: ['website url', 'url', 'link', 'website', 'الرابط', 'رابط الموقع'] },
  descEn: {
    index: 2,
    headers: ['description of what it do', 'description of what it does', 'description', 'desc'],
  },
  descAr: { index: 3, headers: ['وصف لما يقوم به', 'وصف', 'الوصف'] },
  category1En: { index: 4, headers: ['category 1', 'category1', 'primary category', 'category'] },
  category2En: { index: 5, headers: ['category 2', 'category2', 'secondary category'] },
  aiEn: { index: 6, headers: ['ai or not', 'ai', 'is ai', 'ai status'] },
  category1Ar: { index: 7, headers: ['فئة 1', 'الفئة 1', 'فئة1'] },
  category2Ar: { index: 8, headers: ['فئة 2', 'الفئة 2', 'فئة2'] },
  aiAr: { index: 9, headers: ['ذكاء الاصطناعي أم لا', 'الذكاء الاصطناعي أم لا', 'ذكاء اصطناعي'] },
  pricingEn: { index: 10, headers: ['free', 'pricing', 'price', 'cost', 'tier'] },
  pricingAr: { index: 11, headers: ['مجانًا', 'مجاناً', 'مجاني', 'السعر', 'التسعير', 'التكلفة'] },
} as const;

export type Language = 'en' | 'ar';
export type AppView = 'directory' | 'suggestions';

export interface CategoryDefinition {
  id: string;
  en: string;
  ar: string;
}

/**
 * Primary directory categories (All / الكل + the 10 categories matching the live Google Sheet).
 */
export const DEFAULT_CATEGORIES: CategoryDefinition[] = [
  { id: 'all', en: 'All', ar: 'الكل' },
  { id: 'tech-tools', en: 'Tech & Tools', ar: 'التقنية والأدوات' },
  { id: 'knowledge-reference', en: 'Knowledge & Reference', ar: 'المعرفة والمراجع' },
  { id: 'media-entertainment', en: 'Media & Entertainment', ar: 'الإعلام والترفيه' },
  { id: 'news-society', en: 'News & Society', ar: 'الأخبار والمجتمع' },
  { id: 'social-communication', en: 'Social & Communication', ar: 'التواصل الاجتماعي' },
  { id: 'work-finance', en: 'Work & Finance', ar: 'العمل والمالية' },
  { id: 'shopping-services', en: 'Shopping & Services', ar: 'التسوق والخدمات' },
  { id: 'lifestyle-health', en: 'Lifestyle & Health', ar: 'أسلوب الحياة والصحة' },
  { id: 'web-navigation', en: 'Web Navigation', ar: 'التصفح والبحث على الويب' },
  { id: 'ai-automation', en: 'AI & Automation', ar: 'ذكاء الاصطناعي وأتمتة' },
];

export const UI_TEXT = {
  en: {
    dir: 'ltr' as const,
    brandName: 'Compass Pulse',
    navDirectory: 'Directory',
    navSuggestions: 'Suggestions',
    navAria: 'Primary navigation',
    searchPlaceholder: 'Search websites, descriptions, or categories...',
    searchAria: 'Search websites',
    clearSearchAria: 'Clear search',
    aiOnlyLabel: 'AI Only',
    aiOnlyAria: 'Filter AI websites only',
    savedLabel: 'Saved',
    savedFilterAria: 'Filter saved websites only',
    sortDefault: 'Sort',
    sortAsc: 'A–Z',
    sortDesc: 'Z–A',
    sortAria: 'Sort websites by name',
    pricingLabel: 'Pricing',
    pricingAria: 'Filter websites by pricing',
    pricingOptions: {
      all: 'All',
      free: 'Free',
      paid: 'Paid',
      'free-and-paid': 'Free and Paid',
    },
    saveSiteAria: (name: string) => `Save ${name} to bookmarks`,
    unsaveSiteAria: (name: string) => `Remove ${name} from bookmarks`,
    saveButtonLabel: 'Save',
    savedButtonLabel: 'Saved',
    emptySavedTitle: 'No saved websites yet',
    emptySavedHint: 'Click the bookmark icon on any website card to save it here for quick access.',
    refreshLabel: 'Refresh',
    refreshingLabel: 'Refreshing...',
    refreshAria: 'Refresh live Google Sheet data',
    darkAria: 'Switch to dark mode',
    lightAria: 'Switch to light mode',
    langGroupAria: 'Language switch',
    categoriesAria: 'Category filters',
    visitLabel: 'Visit Website',
    closeModalAria: 'Close modal',
    emptyTitle: 'No matching websites found',
    emptyHint: 'Try adjusting your search query, turning off AI Only, or choosing another category.',
    resetFilters: 'Reset filters',
    loadMore: 'Load more',
    showingCount: (shown: number, total: number) => `Showing ${shown} of ${total}`,
    totalCount: (total: number) => `${total} ${total === 1 ? 'website' : 'websites'}`,
    retryLabel: 'Retry',
    loadingLabel: 'Loading directory...',
    errorTitle: 'Could not load live Google Sheet data',
    errorNoRows: 'The Google Sheet returned 0 valid rows.',
    sampleNotice: 'Sample data shown because SHEET_CSV_URL is empty.',
    adLabel: 'Advertisement',
    adSlotAria: 'Advertisement slot',
    adPlaceholderTitle: 'Ad space available',
    adPlaceholderSub: (size: string) => `Reserved slot · ${size}`,
    suggestions: {
      title: 'Suggestions',
      intro: "Tell us about a website that you found helpful and you think that we don't have it.",
      urlLabel: 'Website URL',
      urlPlaceholder: 'https://example.com',
      urlRequiredError: 'Please enter a website URL.',
      urlInvalidError:
        'Please enter a valid URL starting with http:// or https:// (for example, https://example.com).',
      notesLabel: 'Notes / Category',
      notesOptional: 'Optional',
      notesPlaceholder: 'What does it do or which category fits best?',
      submitLabel: 'Submit Suggestion',
      submittingLabel: 'Submitting...',
      cooldownLabel: (seconds: number) => `Wait ${seconds}s to submit again`,
      backToDirectory: 'Back to Directory',
      duplicateHint: (domain: string) =>
        `Heads up: ${domain} may already be in Compass Pulse, though you can still submit a note or specific page.`,
      successTitle: 'Thank you for your suggestion!',
      successBody: (domain: string) =>
        `${domain} has been saved for manual review before being added to the main directory.`,
      errorTitle: 'Submission failed',
      errorNotConfigured:
        'The suggestions endpoint is not configured yet. Deploy the Apps Script Web App and set SUGGESTIONS_WEBAPP_URL in src/config/constants.ts.',
      errorGeneric: 'Could not send your suggestion right now. Please try again shortly.',
      reviewNote:
        'Submissions are saved to a separate review queue and checked before appearing in Compass Pulse.',
    },
  },
  ar: {
    dir: 'rtl' as const,
    brandName: 'Compass Pulse',
    navDirectory: 'الدليل',
    navSuggestions: 'الاقتراحات',
    navAria: 'التنقل الرئيسي',
    searchPlaceholder: 'ابحث في المواقع أو الأوصاف أو الفئات...',
    searchAria: 'البحث في المواقع',
    clearSearchAria: 'مسح البحث',
    aiOnlyLabel: 'ذكاء اصطناعي فقط',
    aiOnlyAria: 'عرض مواقع الذكاء الاصطناعي فقط',
    savedLabel: 'المحفوظات',
    savedFilterAria: 'عرض المواقع المحفوظة فقط',
    sortDefault: 'ترتيب',
    sortAsc: 'A–Z',
    sortDesc: 'Z–A',
    sortAria: 'ترتيب المواقع حسب الاسم',
    pricingLabel: 'السعر',
    pricingAria: 'تصفية المواقع حسب السعر',
    pricingOptions: {
      all: 'الكل',
      free: 'مجاناً',
      paid: 'مدفوع',
      'free-and-paid': 'مجاناً ومدفوع',
    },
    saveSiteAria: (name: string) => `حفظ ${name} في المفضلة`,
    unsaveSiteAria: (name: string) => `إزالة ${name} من المفضلة`,
    saveButtonLabel: 'حفظ',
    savedButtonLabel: 'محفوظ',
    emptySavedTitle: 'لا توجد مواقع محفوظة بعد',
    emptySavedHint: 'اضغط على أيقونة الحفظ في أي بطاقة موقع لإضافته إلى قائمتك المفضلة.',
    refreshLabel: 'تحديث',
    refreshingLabel: 'جارٍ التحديث...',
    refreshAria: 'تحديث بيانات جدول Google المباشر',
    darkAria: 'التبديل إلى الوضع الداكن',
    lightAria: 'التبديل إلى الوضع الفاتح',
    langGroupAria: 'تبديل اللغة',
    categoriesAria: 'تصفية حسب الفئة',
    visitLabel: 'اضغط على هذا الرابط',
    closeModalAria: 'إغلاق النافذة',
    emptyTitle: 'لا توجد مواقع مطابقة',
    emptyHint: 'جرّب تعديل عبارة البحث أو إيقاف خيار الذكاء الاصطناعي أو اختيار فئة أخرى.',
    resetFilters: 'إعادة ضبط الفلاتر',
    loadMore: 'عرض المزيد',
    showingCount: (shown: number, total: number) => `عرض ${shown} من أصل ${total}`,
    totalCount: (total: number) => `${total} موقع`,
    retryLabel: 'إعادة المحاولة',
    loadingLabel: 'جاري تحميل الدليل...',
    errorTitle: 'تعذّر تحميل بيانات جدول Google المباشر',
    errorNoRows: 'أرجع جدول Google عدد 0 من الصفوف الصالحة.',
    sampleNotice: 'يتم عرض بيانات تجريبية لأن رابط SHEET_CSV_URL غير مضبوط.',
    adLabel: 'إعلان',
    adSlotAria: 'مساحة إعلانية',
    adPlaceholderTitle: 'مساحة إعلانية متاحة',
    adPlaceholderSub: (size: string) => `مساحة مخصصة · ${size}`,
    suggestions: {
      title: 'الاقتراحات',
      intro: 'أخبرنا عن موقع وجدته مفيداً وتعتقد أنه غير موجود في الدليل بعد.',
      urlLabel: 'رابط الموقع',
      urlPlaceholder: 'https://example.com',
      urlRequiredError: 'يرجى إدخال رابط الموقع.',
      urlInvalidError:
        'يرجى إدخال رابط صالح يبدأ بـ http:// أو https:// (مثال: https://example.com).',
      notesLabel: 'ملاحظات / الفئة',
      notesOptional: 'اختياري',
      notesPlaceholder: 'ما الذي يقدمه الموقع أو ما هي الفئة الأنسب له؟',
      submitLabel: 'إرسال الاقتراح',
      submittingLabel: 'جارٍ الإرسال...',
      cooldownLabel: (seconds: number) => `يرجى الانتظار ${seconds} ثانية قبل الإرسال مجدداً`,
      backToDirectory: 'العودة إلى الدليل',
      duplicateHint: (domain: string) =>
        `تنبيه: يبدو أن ${domain} موجود بالفعل في Compass Pulse، ويمكنك المتابعة إن كنت تقترح صفحة أو ملاحظة محددة.`,
      successTitle: 'شكراً على اقتراحك!',
      successBody: (domain: string) =>
        `تم حفظ ${domain} في قائمة المراجعة اليدوية قبل إضافته إلى الدليل الرئيسي.`,
      errorTitle: 'تعذّر إرسال الاقتراح',
      errorNotConfigured:
        'رابط خدمة الاقتراحات غير مضبوط بعد. قم بنشر كود Apps Script كـ Web App ثم ضع الرابط في SUGGESTIONS_WEBAPP_URL داخل src/config/constants.ts.',
      errorGeneric: 'تعذّر إرسال اقتراحك حالياً. يرجى المحاولة مرة أخرى بعد قليل.',
      reviewNote:
        'تُحفظ الاقتراحات في قائمة مراجعة منفصلة وتُفحص يدوياً قبل ظهورها في Compass Pulse.',
    },
  },
} as const;
