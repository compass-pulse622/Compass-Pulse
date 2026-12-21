import { useCallback, useEffect, useState } from 'react';

const STORAGE_BOOKMARKS_KEY = 'compass-pulse-bookmarks';

export function normalizeBookmarkKey(url: string): string {
  return url.trim().replace(/\/+$/, '').toLowerCase();
}

function loadInitialBookmarks(): Set<string> {
  try {
    const raw = window.localStorage.getItem(STORAGE_BOOKMARKS_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(
        parsed
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map(normalizeBookmarkKey)
      );
    }
  } catch {
    // Ignore storage or JSON errors
  }
  return new Set();
}

export function useBookmarks() {
  const [bookmarkedKeys, setBookmarkedKeys] = useState<Set<string>>(loadInitialBookmarks);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_BOOKMARKS_KEY,
        JSON.stringify(Array.from(bookmarkedKeys))
      );
    } catch {
      // Ignore storage quota/access errors
    }
  }, [bookmarkedKeys]);

  // Keep bookmarks in sync across tabs
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_BOOKMARKS_KEY) {
        setBookmarkedKeys(loadInitialBookmarks());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const isBookmarked = useCallback(
    (url: string) => bookmarkedKeys.has(normalizeBookmarkKey(url)),
    [bookmarkedKeys]
  );

  const toggleBookmark = useCallback((url: string) => {
    const key = normalizeBookmarkKey(url);
    if (!key) return;
    setBookmarkedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }, []);

  return {
    bookmarkedCount: bookmarkedKeys.size,
    isBookmarked,
    toggleBookmark,
  };
}
