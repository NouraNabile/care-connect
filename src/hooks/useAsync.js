import { useCallback, useEffect, useRef, useState } from 'react';

// Runs an async function on mount (and whenever `deps` change) and exposes
//   { data, loading, error, reload }
// Every screen that talks to a service uses this, so loading / error / empty
// handling looks the same everywhere.
export function useAsync(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  // Each call gets an id; if a newer call started (or the screen unmounted),
  // the older result is ignored instead of overwriting fresh state.
  const callId = useRef(0);

  const run = useCallback(async () => {
    const id = ++callId.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await fn();
      if (id === callId.current) setState({ data, loading: false, error: null });
    } catch (error) {
      if (id === callId.current) setState({ data: null, loading: false, error });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    run();
    return () => {
      callId.current++; // invalidate in-flight call on unmount
    };
  }, [run]);

  return { ...state, reload: run };
}
