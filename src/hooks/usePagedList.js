import { useCallback, useEffect, useRef, useState } from 'react';

// Infinite list: loads page 1, then more pages on demand.
//   fetchPage(cursor) -> { items, nextCursor, ...anythingElse }   (anythingElse is returned as `meta`,
//   e.g. the tab counts). Re-runs from page 1 whenever `deps` change (search text, filters...).
export function usePagedList(fetchPage, deps = []) {
  const [s, setS] = useState({ items: [], meta: null, cursor: null, loading: true, loadingMore: false, error: null });
  const gen = useRef(0); // answers from an older request are ignored

  const reload = useCallback(async () => {
    const id = ++gen.current;
    setS((p) => ({ ...p, loading: true, error: null }));
    try {
      const { items, nextCursor, ...meta } = await fetchPage(null);
      if (id === gen.current) setS({ items, meta, cursor: nextCursor, loading: false, loadingMore: false, error: null });
    } catch (error) {
      if (id === gen.current) setS((p) => ({ ...p, loading: false, error }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  const loadMore = useCallback(async () => {
    if (!s.cursor || s.loadingMore || s.loading) return;
    const id = gen.current;
    setS((p) => ({ ...p, loadingMore: true }));
    try {
      const { items, nextCursor, ...meta } = await fetchPage(s.cursor);
      if (id === gen.current) {
        setS((p) => ({ ...p, items: [...p.items, ...items], meta, cursor: nextCursor, loadingMore: false }));
      }
    } catch (e) {
      if (id === gen.current) setS((p) => ({ ...p, loadingMore: false }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.cursor, s.loadingMore, s.loading, ...deps]);

  useEffect(() => {
    reload();
    return () => {
      gen.current++;
    };
  }, [reload]);

  return { ...s, reload, loadMore };
}
