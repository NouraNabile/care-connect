import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

const pad = (n) => String(n).padStart(2, '0');

function Unit({ value, label, size }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={[styles.num, { fontSize: size }]}>{pad(value)}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

// HH : MM : SS with HOURS / MINUTES / SECONDS labels.
//   expiresAt  ISO string from the API -> live countdown. The remaining time is ALWAYS
//              computed from this timestamp (never decremented by hand), so it stays
//              correct when the app goes to the background.
//   staticMs   a fixed duration that does NOT tick (the "Link will expire in 48:00:00" preview).
//   size       digit size, so the same component fits the sheet and the details screen.
export default function Countdown({ expiresAt, staticMs, onExpire, size = 28, align = 'center' }) {
  const calc = () =>
    staticMs != null ? staticMs : Math.max(0, new Date(expiresAt).getTime() - Date.now());
  const [left, setLeft] = useState(calc);

  useEffect(() => {
    if (staticMs != null) return undefined;
    const tick = () => {
      const ms = calc();
      setLeft(ms);
      if (ms === 0) {
        clearInterval(timer);
        onExpire?.();
      }
    };
    const timer = setInterval(tick, 1000);
    tick();
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expiresAt, staticMs]);

  const h = Math.floor(left / 3600000);
  const m = Math.floor((left % 3600000) / 60000);
  const s = Math.floor((left % 60000) / 1000);

  return (
    <View style={[styles.row, { justifyContent: align === 'left' ? 'flex-start' : 'center' }]}>
      <Unit value={h} label="HOURS" size={size} />
      <Text style={[styles.colon, { fontSize: size * 0.6 }]}>:</Text>
      <Unit value={m} label="MINUTES" size={size} />
      <Text style={[styles.colon, { fontSize: size * 0.6 }]}>:</Text>
      <Unit value={s} label="SECONDS" size={size} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  num: { fontWeight: '700', color: COLORS.green },
  colon: { color: COLORS.muted, marginHorizontal: 10, marginTop: 4 },
  label: { fontSize: 7, color: COLORS.muted, marginTop: 4, letterSpacing: 0.5 },
});
