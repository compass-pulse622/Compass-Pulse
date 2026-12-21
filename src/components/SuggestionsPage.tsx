import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import {
  SUGGESTION_COOLDOWN_SECONDS,
  SUGGESTIONS_WEBAPP_URL,
  UI_TEXT,
  type Language,
} from '../config/constants';

const STORAGE_COOLDOWN_KEY = 'compass-pulse-suggestion-cooldown-until';

interface SuggestionsPageProps {
  lang: Language;
  existingDomains: Set<string>;
  onBack: () => void;
}

export function normalizeDomain(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return null;
    }
    return parsed.hostname.toLowerCase().replace(/^www\./, '').replace(/\.+$/, '');
  } catch {
    return null;
  }
}

function validateStrictHttpUrl(raw: string): { valid: boolean; normalizedUrl: string; domain: string } {
  const trimmed = raw.trim();
  if (!trimmed || !/^https?:\/\//i.test(trimmed)) {
    return { valid: false, normalizedUrl: '', domain: '' };
  }

  const domain = normalizeDomain(trimmed);
  if (!domain) {
    return { valid: false, normalizedUrl: '', domain: '' };
  }

  return {
    valid: true,
    normalizedUrl: new URL(trimmed).toString(),
    domain,
  };
}

function readCooldownRemaining(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_COOLDOWN_KEY);
    if (!raw) return 0;
    const until = Number(raw);
    if (!Number.isFinite(until)) return 0;
    return Math.max(0, Math.ceil((until - Date.now()) / 1000));
  } catch {
    return 0;
  }
}

export function SuggestionsPage({ lang, existingDomains, onBack }: SuggestionsPageProps) {
  const text = UI_TEXT[lang];
  const s = text.suggestions;
  const isRtl = lang === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const [urlInput, setUrlInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<
    | { kind: 'idle' }
    | { kind: 'success'; domain: string; url: string }
    | { kind: 'error'; message: string }
  >({ kind: 'idle' });
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(readCooldownRemaining);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      const remaining = readCooldownRemaining();
      setCooldownSeconds(remaining);
      if (remaining <= 0) {
        window.clearInterval(timer);
      }
    }, 500);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const duplicateDomain = useMemo(() => {
    const trimmed = urlInput.trim();
    if (!trimmed || !/^https?:\/\//i.test(trimmed)) return null;
    const domain = normalizeDomain(trimmed);
    if (!domain) return null;
    return existingDomains.has(domain) ? domain : null;
  }, [urlInput, existingDomains]);

  const startCooldown = () => {
    const until = Date.now() + SUGGESTION_COOLDOWN_SECONDS * 1000;
    try {
      window.localStorage.setItem(STORAGE_COOLDOWN_KEY, String(until));
    } catch {
      // Ignore storage access errors
    }
    setCooldownSeconds(SUGGESTION_COOLDOWN_SECONDS);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitState({ kind: 'idle' });

    // Anti-spam honeypot: silently pretend success if a bot filled the hidden field
    if (honeypot.trim().length > 0) {
      setSubmitState({
        kind: 'success',
        domain: 'your suggestion',
        url: urlInput.trim(),
      });
      setUrlInput('');
      setNotesInput('');
      return;
    }

    if (cooldownSeconds > 0) {
      return;
    }

    const trimmedUrl = urlInput.trim();
    if (!trimmedUrl) {
      setFieldError(s.urlRequiredError);
      return;
    }

    const checked = validateStrictHttpUrl(trimmedUrl);
    if (!checked.valid) {
      setFieldError(s.urlInvalidError);
      return;
    }

    setFieldError(null);

    const endpoint = SUGGESTIONS_WEBAPP_URL.trim();
    if (!endpoint) {
      setSubmitState({ kind: 'error', message: s.errorNotConfigured });
      return;
    }

    setSubmitting(true);

    const payload = {
      url: checked.normalizedUrl,
      submitted_at: new Date().toISOString(),
      status: 'Pending Review',
      normalized_domain: checked.domain,
      notes: notesInput.trim(),
      website_hp: '',
    };

    try {
      // Send as text/plain to avoid CORS preflight failures on Google Apps Script Web Apps
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      // Parse Apps Script JSON response when available
      const rawText = await response.text();
      if (rawText) {
        try {
          const parsed = JSON.parse(rawText) as { ok?: boolean; error?: string };
          if (parsed && parsed.ok === false) {
            throw new Error(parsed.error || s.errorGeneric);
          }
        } catch (parseErr) {
          // If server explicitly returned ok:false, rethrow it
          if (parseErr instanceof Error && parseErr.message !== rawText && !/JSON/i.test(parseErr.message)) {
            throw parseErr;
          }
        }
      }

      setSubmitState({
        kind: 'success',
        domain: checked.domain,
        url: checked.normalizedUrl,
      });
      setUrlInput('');
      setNotesInput('');
      startCooldown();
    } catch (err) {
      const message = err instanceof Error && err.message ? err.message : s.errorGeneric;
      setSubmitState({
        kind: 'error',
        message: message.startsWith('HTTP ') ? `${s.errorGeneric} (${message})` : message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="suggestions-heading"
      className="max-w-xl mx-auto py-4 sm:py-8 flex flex-col gap-6"
    >
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-cp-text-muted dark:text-cp-dark-text-muted hover:text-cp-primary dark:hover:text-cp-dark-primary transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary rounded-md"
        >
          <BackIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{s.backToDirectory}</span>
        </button>
      </div>

      <div className="rounded-2xl bg-cp-card dark:bg-cp-dark-card border border-cp-border dark:border-cp-dark-border p-6 sm:p-8 shadow-[0_4px_20px_rgba(19,24,38,0.04)] dark:shadow-[0_8px_28px_rgba(0,0,0,0.34)] flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <h1
            id="suggestions-heading"
            className={`text-[24px] font-bold tracking-[-0.02em] text-cp-text dark:text-cp-dark-text ${
              isRtl ? 'leading-[34px] tracking-normal text-right' : 'leading-[32px] text-left'
            }`}
          >
            {s.title}
          </h1>
          <p
            className={`text-[15px] text-cp-text-muted dark:text-cp-dark-text-muted text-pretty ${
              isRtl ? 'leading-[26px] text-right' : 'leading-[24px] text-left'
            }`}
          >
            {s.intro}
          </p>
        </header>

        {submitState.kind === 'success' && (
          <div
            role="status"
            className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-900/70 text-emerald-950 dark:text-emerald-100"
          >
            <CheckCircle2
              className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-0.5 min-w-0">
              <p className="text-[14px] font-semibold">{s.successTitle}</p>
              <p className="text-[13px] text-emerald-900/90 dark:text-emerald-200/90 break-words">
                {s.successBody(submitState.domain)}
              </p>
            </div>
          </div>
        )}

        {submitState.kind === 'error' && (
          <div
            role="alert"
            className="flex items-start gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-950/35 border border-red-200 dark:border-red-900/70 text-red-900 dark:text-red-100"
          >
            <AlertCircle
              className="w-5 h-5 shrink-0 mt-0.5 text-red-600 dark:text-red-400"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-0.5 min-w-0">
              <p className="text-[14px] font-semibold">{s.errorTitle}</p>
              <p className="text-[13px] text-red-800/90 dark:text-red-200/90 break-words">
                {submitState.message}
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          {/* Hidden honeypot field for basic anti-spam protection */}
          <div
            aria-hidden="true"
            className="absolute -left-[9999px] w-px h-px overflow-hidden opacity-0 pointer-events-none"
          >
            <label htmlFor="suggestion-company-website">Leave this field empty</label>
            <input
              id="suggestion-company-website"
              name="website_hp"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(event) => setHoneypot(event.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="suggestion-url"
              className="text-[13.5px] font-semibold text-cp-text dark:text-cp-dark-text"
            >
              {s.urlLabel} <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
            </label>
            <input
              id="suggestion-url"
              name="url"
              type="url"
              required
              dir="ltr"
              value={urlInput}
              onChange={(event) => {
                setUrlInput(event.target.value);
                if (fieldError) setFieldError(null);
                if (submitState.kind !== 'idle') setSubmitState({ kind: 'idle' });
              }}
              placeholder={s.urlPlaceholder}
              aria-invalid={Boolean(fieldError)}
              aria-describedby={fieldError ? 'suggestion-url-error' : duplicateDomain ? 'suggestion-url-dup' : undefined}
              className={`w-full px-4 py-2.5 rounded-xl bg-cp-bg dark:bg-cp-dark-bg border text-[14.5px] text-cp-text dark:text-cp-dark-text placeholder:text-cp-text-muted/70 dark:placeholder:text-cp-dark-text-muted/70 focus:outline-none focus:ring-2 transition-[border-color,box-shadow] duration-150 ${
                fieldError
                  ? 'border-red-500 dark:border-red-500 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-cp-border dark:border-cp-dark-border focus:border-cp-primary-container dark:focus:border-cp-dark-primary focus:ring-cp-primary-container/18 dark:focus:ring-cp-dark-primary/20'
              }`}
            />
            {fieldError && (
              <p id="suggestion-url-error" className="text-[12.5px] text-red-600 dark:text-red-400">
                {fieldError}
              </p>
            )}
            {!fieldError && duplicateDomain && (
              <p
                id="suggestion-url-dup"
                className="text-[12.5px] text-cp-secondary dark:text-cp-dark-secondary"
              >
                {s.duplicateHint(duplicateDomain)}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="suggestion-notes"
              className="flex items-center gap-2 text-[13.5px] font-semibold text-cp-text dark:text-cp-dark-text"
            >
              <span>{s.notesLabel}</span>
              <span className="text-[12px] font-normal text-cp-text-muted dark:text-cp-dark-text-muted">
                {s.notesOptional}
              </span>
            </label>
            <input
              id="suggestion-notes"
              name="notes"
              type="text"
              maxLength={240}
              value={notesInput}
              onChange={(event) => setNotesInput(event.target.value)}
              placeholder={s.notesPlaceholder}
              className="w-full px-4 py-2.5 rounded-xl bg-cp-bg dark:bg-cp-dark-bg border border-cp-border dark:border-cp-dark-border text-[14.5px] text-cp-text dark:text-cp-dark-text placeholder:text-cp-text-muted/70 dark:placeholder:text-cp-dark-text-muted/70 focus:outline-none focus:border-cp-primary-container dark:focus:border-cp-dark-primary focus:ring-2 focus:ring-cp-primary-container/18 dark:focus:ring-cp-dark-primary/20 transition-[border-color,box-shadow] duration-150"
            />
          </div>

          <div className="pt-1 flex flex-col gap-3">
            <button
              type="submit"
              disabled={submitting || cooldownSeconds > 0}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-[14.5px] font-semibold bg-cp-primary hover:bg-cp-primary-container dark:bg-cp-dark-primary-container dark:hover:bg-blue-500 text-white disabled:opacity-60 disabled:cursor-not-allowed shadow-sm transition-[background-color,opacity] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cp-primary-container dark:focus-visible:ring-cp-dark-primary"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
              <span>
                {submitting
                  ? s.submittingLabel
                  : cooldownSeconds > 0
                    ? s.cooldownLabel(cooldownSeconds)
                    : s.submitLabel}
              </span>
            </button>

            <p
              className={`text-[12.5px] text-cp-text-muted dark:text-cp-dark-text-muted ${
                isRtl ? 'text-right' : 'text-left'
              }`}
            >
              {s.reviewNote}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
