/**
 * Compass Pulse — Google Apps Script Web App for Website Suggestions
 *
 * Setup:
 * 1. Open your Compass Pulse Google Sheet.
 * 2. Go to Extensions > Apps Script.
 * 3. Paste this entire file into Code.gs and save.
 * 4. Click Deploy > New deployment > Select type: Web app.
 * 5. Set "Execute as" = Me, "Who has access" = Anyone.
 * 6. Authorize and copy the generated Web App URL (/exec).
 * 7. Paste that URL into SUGGESTIONS_WEBAPP_URL inside src/config/constants.ts.
 *
 * Submissions are isolated inside the "suggestions" tab for manual review.
 */

const SUGGESTIONS_TAB_NAME = 'suggestions';
const SUGGESTIONS_HEADERS = [
  'url',
  'submitted_at',
  'status',
  'normalized_domain',
  'notes',
];

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function normalizeDomain(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const cleaned = rawUrl.trim().replace(/^https?:\/\//i, '');
  const host = cleaned.split(/[/?#:]/)[0] || '';
  return host.toLowerCase().replace(/^www\./, '').replace(/\.+$/, '');
}

function isValidHttpUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!/^https?:\/\/[^/\s?#]+\.[^/\s?#]+/i.test(trimmed)) {
    return false;
  }
  return true;
}

/**
 * Neutralizes spreadsheet formula prefixes so untrusted user notes cannot trigger formulas.
 */
function sanitizeSheetCell(value) {
  const str = value == null ? '' : String(value).trim();
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function getOrCreateSuggestionsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SUGGESTIONS_TAB_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SUGGESTIONS_TAB_NAME);
    sheet.appendRow(SUGGESTIONS_HEADERS);
    sheet.setFrozenRows(1);
    return sheet;
  }

  // Ensure headers exist if the tab was created manually and left blank
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(SUGGESTIONS_HEADERS);
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function parseIncomingPayload(e) {
  if (e && e.postData && e.postData.contents) {
    const raw = e.postData.contents.trim();
    if (raw.startsWith('{')) {
      try {
        return JSON.parse(raw);
      } catch (err) {
        // Fall back to e.parameter below
      }
    }
  }
  return (e && e.parameter) || {};
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const data = parseIncomingPayload(e);

    // Server-side honeypot check (matches hidden website_hp input in frontend)
    if (data.website_hp && String(data.website_hp).trim() !== '') {
      return jsonResponse({ ok: true, ignored: true });
    }

    const rawUrl = data.url ? String(data.url).trim() : '';
    if (!isValidHttpUrl(rawUrl)) {
      return jsonResponse({
        ok: false,
        error: 'Please provide a valid http:// or https:// URL.',
      });
    }

    const normalizedDomain =
      data.normalized_domain && String(data.normalized_domain).trim()
        ? normalizeDomain(String(data.normalized_domain))
        : normalizeDomain(rawUrl);

    if (!normalizedDomain) {
      return jsonResponse({
        ok: false,
        error: 'Could not determine a valid domain from the submitted URL.',
      });
    }

    const submittedAt =
      data.submitted_at && String(data.submitted_at).trim()
        ? String(data.submitted_at).trim()
        : new Date().toISOString();

    const status = 'Pending Review';
    const notes = sanitizeSheetCell(data.notes || '');

    const sheet = getOrCreateSuggestionsSheet();
    sheet.appendRow([
      sanitizeSheetCell(rawUrl),
      submittedAt,
      status,
      normalizedDomain,
      notes,
    ]);

    return jsonResponse({
      ok: true,
      url: rawUrl,
      normalized_domain: normalizedDomain,
      status: status,
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : 'Unexpected server error.',
    });
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {
      // Ignore if lock was not acquired
    }
  }
}

/**
 * Optional health-check endpoint so you can verify the deployment URL in a browser.
 */
function doGet() {
  return jsonResponse({
    ok: true,
    service: 'Compass Pulse Suggestions Web App',
    tab: SUGGESTIONS_TAB_NAME,
  });
}
