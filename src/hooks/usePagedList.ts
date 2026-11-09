import { useCallback, useMemo, useState } from 'react';

export const PAGE_SIZE = 50;

/**
 * Renders a long list in pages instead of all at once.
 *
 * At the documented limits a user can hold 2,000 documents and 500 clients. Mapping
 * every row into the screen's ScrollView would build thousands of views on the first
 * frame, which is slow on a mid-range phone and wasteful on web.
 *
 * A windowing FlatList is the other option, but nesting one inside the ScrollView that
 * gives every screen its safe-area, keyboard and max-width behaviour is exactly the
 * pattern React Native warns about. Explicit paging keeps one scroll container, costs
 * nothing in complexity, and tells the user plainly how much is on screen.
 *
 * The page resets whenever the filtered result changes, so a new search always starts
 * at the top.
 */
export function usePagedList<T>(items: readonly T[]): {
  visible: T[];
  hasMore: boolean;
  remaining: number;
  showMore: () => void;
} {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [seen, setSeen] = useState(items);

  // React's documented way to adjust state when an input changes: compare during
  // render and set immediately. An effect would paint one frame with the stale limit
  // first, briefly showing the previous page length under a new search.
  if (seen !== items) {
    setSeen(items);
    setLimit(PAGE_SIZE);
  }

  const effectiveLimit = seen === items ? limit : PAGE_SIZE;
  const visible = useMemo(() => items.slice(0, effectiveLimit), [items, effectiveLimit]);
  const showMore = useCallback(() => setLimit((n) => n + PAGE_SIZE), []);

  return {
    visible,
    hasMore: items.length > effectiveLimit,
    remaining: Math.max(0, items.length - effectiveLimit),
    showMore,
  };
}
