import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

const pad = (n) => String(n).padStart(2, '0');

// 47 : 59 : 48 with HOURS / MINUTES / SECONDS labels, counting down to `expiresAt`
// (ISO string from the API). Remaining time is always computed from the real
// expiry timestamp, never decremented by hand - so it stays correct if the app
// goes to the background. `size` lets the same component fit the sheet and the details screen.
export default function Countdown({ expiresAt, onExpire, size = 28, align = 'center' }) {
  const calc = () => Math.max(0, new Date(expiresAt).getTime() - Date.now());
  const [left, setLeft] = useState(calc);

  useEffect(() => {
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
  }, [expiresAt]);

  const h = Math.floor(left / 3600000);
  const m = Math.floor((left % 3600000) / 60000);
  const s = Math.floor((left % 60000) / 1000);

  const Unit = ({ value, label }) => (
    <View style={{ alignItems: 'center' }}>
      <Text style={[styles.num, { fontSize: size }]}>{pad(value)}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );

  return (
    <View style={[styles.row, { justifyContent: align === 'left' ? 'flex-start' : 'center' }]}>
      <Unit value={h} label="HOURS" />
      <Text style={[styles.colon, { fontSize: size * 0.6 }]}>:</Text>
      <Unit value={m} label="MINUTES" />
      <Text style={[styles.colon, { fontSize: size * 0.6 }]}>:</Text>
      <Unit value={s} label="SECONDS" />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  num: { fontWeight: '700', color: COLORS.green },
  colon: { color: COLORS.muted, marginHorizontal: 10, marginTop: 4 },
  label: { fontSize: 7, color: COLORS.muted, marginTop: 4, letterSpacing: 0.5 },
});
