import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

// Overview number card. `value` null/undefined shows a dash while loading.
export default function StatCard({ label, value, caption, style }) {
  return (
    <View style={[styles.card, style]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value ?? '—'}</Text>
      <Text style={styles.caption}>{caption}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
  },
  label: { fontSize: 10, color: COLORS.muted },
  value: { fontSize: 24, fontWeight: '700', color: COLORS.text, marginTop: 6 },
  caption: { fontSize: 9, color: COLORS.muted, marginTop: 4 },
});
