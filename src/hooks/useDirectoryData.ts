import { useCallback, useEffect, useState } from 'react';
import { SHEET_CSV_URL } from '../config/constants';
import { SAMPLE_DIRECTORY_CSV } from '../data/sampleSites';
import { parseDirectoryCsv, type DirectoryEntry } from '../utils/directoryParser';

export type DataSourceMode = 'live' | 'sample' | 'error';

interface UseDirectoryDataResult {
  entries: DirectoryEntry[];
  loading: boolean;
  refreshing: boolean;
  sourceMode: DataSourceMode;
  errorMessage: string | null;
  refresh: () => void;
}

function buildFetchUrl(baseUrl: string, cacheBust: boolean): string {
  if (!cacheBust) return baseUrl;
  const separator = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${separator}_t=${Date.now()}`;
}

export function useDirectoryData(): UseDirectoryDataResult {
  const configuredUrl = SHEET_CSV_URL.trim();

  const [entries, setEntries] = useState<DirectoryEntry[]>(() =>
    configuredUrl ? [] : parseDirectoryCsv(SAMPLE_DIRECTORY_CSV)
  );
  const [loading, setLoading] = useState<boolean>(Boolean(configuredUrl));
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [sourceMode, setSourceMode] = useState<DataSourceMode>(
    configuredUrl ? 'live' : 'sample'
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState<number>(0);

  useEffect(() => {
    if (!configuredUrl) {
      setEntries(parseDirectoryCsv(SAMPLE_DIRECTORY_CSV));
      setSourceMode('sample');
      setErrorMessage(null);
      setLoading(false);
      setRefreshing(false);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;
    const isManualRefresh = reloadTick > 0;

    async function loadLiveSheet() {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setErrorMessage(null);

      try {
        const requestUrl = buildFetchUrl(configuredUrl, isManualRefresh);
        const response = await fetch(requestUrl, {
          signal: controller.signal,
          cache: 'no-store',
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ''}`);
        }

        const csvText = await response.text();
        const parsed = parseDirectoryCsv(csvText);

        if (cancelled) return;

        if (parsed.length === 0) {
          setEntries([]);
          setSourceMode('error');
          setErrorMessage('HTTP 200 — 0 valid rows returned');
          return;
        }

        setEntries(parsed);
        setSourceMode('live');
        setErrorMessage(null);
      } catch (err) {
        if (cancelled || controller.signal.aborted) return;
        const message = err instanceof Error ? err.message : 'Network request failed';
        // Never silently swap in sample data when SHEET_CSV_URL is configured
        setEntries([]);
        setSourceMode('error');
        setErrorMessage(message);
      } finally {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    void loadLiveSheet();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [configuredUrl, reloadTick]);

  const refresh = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  return { entries, loading, refreshing, sourceMode, errorMessage, refresh };
}
