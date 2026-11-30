import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

const LEVELS = [
  { label: '', color: '#E0E0E0' },
  { label: 'Weak password', color: COLORS.error },
  { label: 'Medium password', color: COLORS.gold },
  { label: 'Strong password', color: COLORS.green },
];

export function getStrength(pw) {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  return Math.max(score, 1);
}

export default function StrengthBar({ password }) {
  const level = getStrength(password);
  return (
    <View style={{ marginTop: -6, marginBottom: 14 }}>
      <View style={styles.bars}>
        {[1, 2, 3].map((i) => (
          <View
            key={i}
            style={[styles.bar, { backgroundColor: i <= level ? LEVELS[level].color : '#E0E0E0' }]}
          />
        ))}
      </View>
      {!!password && <Text style={[styles.label, { color: LEVELS[level].color }]}>{LEVELS[level].label}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  bars: { flexDirection: 'row', gap: 6 },
  bar: { flex: 1, height: 4, borderRadius: 2 },
  label: { fontSize: 10, fontWeight: '600', alignSelf: 'flex-end', marginTop: 4 },
});
