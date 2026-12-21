import { SHEET_COLUMNS } from '../config/constants';

export type PricingTier = 'free' | 'paid' | 'free-and-paid' | '';
export type PricingFilter = 'all' | 'free' | 'paid' | 'free-and-paid';

export interface DirectoryEntry {
  id: string;
  name: string;
  url: string;
  logoDirectUrl: string | null;
  faviconUrl: string;
  descEn: string;
  descAr: string;
  category1En: string;
  category2En: string;
  category1Ar: string;
  category2Ar: string;
  isAI: boolean;
  aiLabelEn: string;
  aiLabelAr: string;
  pricingTier: PricingTier;
  pricingLabelEn: string;
  pricingLabelAr: string;
  searchText: string;
}

const MULTI_PART_TLDS = new Set([
  'co.uk',
  'org.uk',
  'gov.uk',
  'ac.uk',
  'com.au',
  'net.au',
  'org.au',
  'co.jp',
  'co.in',
  'com.br',
  'com.mx',
  'com.eg',
  'com.sa',
  'co.za',
  'com.tr',
]);

/**
 * Parses RFC-4180 CSV text into rows of string cells.
 * Handles quoted values, escaped double-quotes (""), CRLF/LF, and embedded newlines.
 */
export function parseCsvRows(rawText: string): string[][] {
  const text = rawText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') {
        i++;
      }
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows;
}

/**
 * Validates and normalizes a raw Website URL cell. Returns null if blank or malformed.
 */
export function normalizeWebsiteUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Reject formulas or dangerous schemes
  if (trimmed.startsWith('=') || /^(javascript|data|vbscript):/i.test(trimmed)) {
    return null;
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Derives Google's 128px favicon URL from a normalized website URL.
 */
export function buildFaviconUrl(normalizedUrl: string): string {
  return `https://www.google.com/s2/favicons?sz=128&domain_url=${encodeURIComponent(normalizedUrl)}`;
}

/**
 * Returns a direct HTTP(S) image URL from Column A only if it is NOT a spreadsheet formula
 * (such as =IMAGE(...)). Otherwise returns null so the app derives the favicon from Column B.
 */
export function sanitizeLogoCell(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Ignore raw formulas like =IMAGE("...")
  if (trimmed.startsWith('=') || /^image\s*\(/i.test(trimmed)) {
    return null;
  }

  if (!/^https?:\/\//i.test(trimmed)) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }

  return null;
}

function titleCaseToken(token: string): string {
  if (!token) return '';
  return token
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

/**
 * Derives a clean English display name from a website URL's domain.
 * Examples:
 * - https://www.coolors.co/ -> Coolors
 * - https://notion.so -> Notion
 * - https://press.stripe.com -> Stripe Press
 * - https://linear.app/ -> Linear
 */
export function deriveDisplayNameFromUrl(normalizedUrl: string): string {
  try {
    const { hostname } = new URL(normalizedUrl);
    const cleaned = hostname.toLowerCase().replace(/^www\./, '').replace(/\.+$/, '');
    const parts = cleaned.split('.').filter(Boolean);

    if (parts.length <= 1) {
      return titleCaseToken(cleaned) || hostname;
    }

    const lastTwo = parts.slice(-2).join('.');
    const tldCount = MULTI_PART_TLDS.has(lastTwo) && parts.length > 2 ? 2 : 1;
    const withoutTld = parts.slice(0, parts.length - tldCount);

    if (withoutTld.length === 1) {
      return titleCaseToken(withoutTld[0]);
    }

    // For subdomains like press.stripe.com -> "Stripe Press"
    const domain = titleCaseToken(withoutTld[withoutTld.length - 1]);
    const sub = titleCaseToken(withoutTld[withoutTld.length - 2]);

    if (['m', 'app', 'web', 'en', 'ar', 'www2'].includes(sub.toLowerCase())) {
      return domain;
    }

    return `${domain} ${sub}`.trim();
  } catch {
    return normalizedUrl.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');
  }
}

/**
 * Treats empty values, "None" (case-insensitive), and Arabic "لا شيء" as empty.
 */
export function normalizeOptionalCategory(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const lower = trimmed.toLowerCase();
  if (lower === 'none' || lower === 'n/a' || lower === '-' || trimmed === 'لا شيء') {
    return '';
  }
  return trimmed;
}

/**
 * Normalizes AI status across English and Arabic sheet values.
 * Checks explicit negative and unknown markers first so "Not AI" / "ليس ذكاءً اصطناعيًا"
 * and "Unknown" / "غير معروف" are never misclassified as AI.
 */
export function normalizeAiFlag(
  rawEn: string,
  rawAr: string
): { isAI: boolean; aiLabelEn: string; aiLabelAr: string } {
  const combined = `${rawEn} ${rawAr}`.trim().toLowerCase();

  if (!combined) {
    return { isAI: false, aiLabelEn: 'Not AI', aiLabelAr: 'ليس ذكاء اصطناعي' };
  }

  const isExplicitlyUnknown =
    combined.includes('unknown') || combined.includes('غير معروف');

  if (isExplicitlyUnknown) {
    return { isAI: false, aiLabelEn: 'Unknown', aiLabelAr: 'غير معروف' };
  }

  const isExplicitlyNegative =
    /\b(not|no|non|false|none|0)\b/i.test(combined) ||
    combined.includes('ليس') ||
    combined.includes('غير') ||
    combined.includes('ليست') ||
    combined === 'لا';

  if (isExplicitlyNegative) {
    return { isAI: false, aiLabelEn: 'Not AI', aiLabelAr: 'ليس ذكاء اصطناعي' };
  }

  const isExplicitlyPositive =
    /\b(ai|yes|true|1|y|artificial intelligence|llm|ml)\b/i.test(combined) ||
    combined.includes('ذكاء') ||
    combined.includes('الذكاء') ||
    combined.includes('نعم');

  if (isExplicitlyPositive) {
    return { isAI: true, aiLabelEn: 'AI', aiLabelAr: 'ذكاء اصطناعي' };
  }

  return { isAI: false, aiLabelEn: 'Not AI', aiLabelAr: 'ليس ذكاء اصطناعي' };
}

function stripArabicDiacritics(value: string): string {
  return value.replace(/[\u064B-\u065F\u0670]/g, '');
}

/**
 * Normalizes pricing tier across English and Arabic sheet values.
 * Preserves the exact Arabic label from the sheet when present (e.g., "مجاني" vs "مجاناً").
 */
export function normalizePricing(
  rawEn: string,
  rawAr: string
): { pricingTier: PricingTier; pricingLabelEn: string; pricingLabelAr: string } {
  const cleanEn = rawEn.trim();
  const cleanAr = rawAr.trim();

  if (!cleanEn && !cleanAr) {
    return { pricingTier: '', pricingLabelEn: '', pricingLabelAr: '' };
  }

  const enLower = cleanEn.toLowerCase().replace(/\s+/g, ' ');
  const arNorm = stripArabicDiacritics(cleanAr).replace(/\s+/g, ' ');

  const hasFreeEn = /\bfree\b|\bfreemium\b/.test(enLower);
  const hasPaidEn = /\bpaid\b|\bfreemium\b|\bpremium\b/.test(enLower);
  const hasFreeAr = arNorm.includes('مجان');
  const hasPaidAr = arNorm.includes('مدفوع');

  const isBoth = (hasFreeEn && hasPaidEn) || (hasFreeAr && hasPaidAr) || enLower.includes('free and paid') || enLower.includes('free & paid');

  if (isBoth) {
    return {
      pricingTier: 'free-and-paid',
      pricingLabelEn: 'Free and Paid',
      pricingLabelAr: cleanAr || 'مجاني ومدفوع',
    };
  }

  if (hasPaidEn || hasPaidAr) {
    return {
      pricingTier: 'paid',
      pricingLabelEn: 'Paid',
      pricingLabelAr: cleanAr || 'مدفوع',
    };
  }

  if (hasFreeEn || hasFreeAr) {
    return {
      pricingTier: 'free',
      pricingLabelEn: 'Free',
      pricingLabelAr: cleanAr || 'مجاني',
    };
  }

  return {
    pricingTier: '',
    pricingLabelEn: cleanEn,
    pricingLabelAr: cleanAr,
  };
}

export function getPricingBadgeClasses(tier: PricingTier): string {
  switch (tier) {
    case 'free':
      return 'bg-emerald-50 dark:bg-emerald-950/45 text-emerald-800 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/60';
    case 'paid':
      return 'bg-amber-50 dark:bg-amber-950/45 text-amber-800 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/60';
    case 'free-and-paid':
      return 'bg-blue-50 dark:bg-blue-950/45 text-cp-primary dark:text-cp-dark-primary border-cp-primary/20 dark:border-cp-dark-primary/30';
    default:
      return 'bg-cp-surface-low dark:bg-cp-dark-surface-low text-cp-text-muted dark:text-cp-dark-text-muted border-cp-border/80 dark:border-cp-dark-border';
  }
}

function normalizeHeader(header: string): string {
  return stripArabicDiacritics(header.trim().toLowerCase().replace(/\s+/g, ' '));
}

type ColumnIndexMap = Record<keyof typeof SHEET_COLUMNS, number>;

function resolveColumnIndices(headerRow: string[]): { indices: ColumnIndexMap; hasHeader: boolean } {
  const normalizedHeaders = headerRow.map(normalizeHeader);
  const keys = Object.keys(SHEET_COLUMNS) as Array<keyof typeof SHEET_COLUMNS>;

  const indices = {} as ColumnIndexMap;
  let matchedCount = 0;

  for (const key of keys) {
    const config = SHEET_COLUMNS[key];
    const matchIndex = normalizedHeaders.findIndex((cell) =>
      config.headers.some((candidate) => normalizeHeader(candidate) === cell)
    );

    if (matchIndex !== -1) {
      indices[key] = matchIndex;
      matchedCount++;
    } else {
      indices[key] = config.index;
    }
  }

  // Treat row 0 as header if at least 2 column names matched, or if cell B doesn't look like a URL
  const cellB = headerRow[SHEET_COLUMNS.url.index] ?? '';
  const hasHeader = matchedCount >= 2 || (cellB.trim().length > 0 && !normalizeWebsiteUrl(cellB));

  return { indices, hasHeader };
}

function readCell(row: string[], index: number): string {
  if (index < 0 || index >= row.length) return '';
  return (row[index] ?? '').trim();
}

/**
 * Parses raw Google Sheet CSV text into normalized DirectoryEntry records.
 * Skips blank or malformed rows where Website URL is empty/invalid.
 */
export function parseDirectoryCsv(csvText: string): DirectoryEntry[] {
  const rows = parseCsvRows(csvText);
  if (rows.length === 0) return [];

  const { indices, hasHeader } = resolveColumnIndices(rows[0]);
  const startRow = hasHeader ? 1 : 0;
  const entries: DirectoryEntry[] = [];
  const seenUrls = new Set<string>();

  for (let i = startRow; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.every((cell) => !cell || !cell.trim())) {
      continue;
    }

    const rawUrl = readCell(row, indices.url);
    const normalizedUrl = normalizeWebsiteUrl(rawUrl);
    if (!normalizedUrl) {
      continue;
    }

    // Prevent exact duplicate rows from inflating counts
    const dedupeKey = normalizedUrl.replace(/\/+$/, '').toLowerCase();
    if (seenUrls.has(dedupeKey)) {
      continue;
    }
    seenUrls.add(dedupeKey);

    const logoDirectUrl = sanitizeLogoCell(readCell(row, indices.logo));
    const faviconUrl = buildFaviconUrl(normalizedUrl);
    const name = deriveDisplayNameFromUrl(normalizedUrl);
    const descEn = readCell(row, indices.descEn);
    const descAr = readCell(row, indices.descAr);
    const category1En = readCell(row, indices.category1En);
    const category2En = normalizeOptionalCategory(readCell(row, indices.category2En));
    const category1Ar = readCell(row, indices.category1Ar);
    const category2Ar = normalizeOptionalCategory(readCell(row, indices.category2Ar));

    const { isAI, aiLabelEn, aiLabelAr } = normalizeAiFlag(
      readCell(row, indices.aiEn),
      readCell(row, indices.aiAr)
    );

    const { pricingTier, pricingLabelEn, pricingLabelAr } = normalizePricing(
      readCell(row, indices.pricingEn),
      readCell(row, indices.pricingAr)
    );

    const searchText = [
      name,
      normalizedUrl,
      descEn,
      descAr,
      category1En,
      category2En,
      category1Ar,
      category2Ar,
      aiLabelEn,
      aiLabelAr,
      pricingLabelEn,
      pricingLabelAr,
    ]
      .join(' ')
      .toLowerCase();

    entries.push({
      id: `${i}-${dedupeKey}`,
      name,
      url: normalizedUrl,
      logoDirectUrl,
      faviconUrl,
      descEn,
      descAr,
      category1En,
      category2En,
      category1Ar,
      category2Ar,
      isAI,
      aiLabelEn,
      aiLabelAr,
      pricingTier,
      pricingLabelEn,
      pricingLabelAr,
      searchText,
    });
  }

  return entries;
}
