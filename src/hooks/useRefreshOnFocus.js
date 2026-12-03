import { useCallback, useRef } from 'react';
import { useFocusEffect } from 'expo-router';

// Tab screens stay mounted, so coming back to one (e.g. after saving a visit) would show old data.
// This calls `reload` every time the screen gets focus again. The first focus is skipped
// because the screen has just loaded its data on mount.
export function useRefreshOnFocus(reload) {
  const first = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (first.current) {
        first.current = false;
        return;
      }
      reload();
    }, [reload])
  );
}
