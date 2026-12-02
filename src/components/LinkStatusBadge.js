import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

const LOOK = {
  active: { label: 'Active', bg: COLORS.completedLight, fg: COLORS.completed },
  expired: { label: 'Expired', bg: '#FDE8E6', fg: COLORS.error },
  cancelled: { label: 'Cancelled', bg: '#ECEEEC', fg: COLORS.muted },
};

// Small pill for an investigation link status ('active' | 'expired' | 'cancelled').
export default function LinkStatusBadge({ status }) {
  const l = LOOK[status] || LOOK.cancelled;
  return (
    <View style={[styles.pill, { backgroundColor: l.bg }]}>
      <Text style={[styles.text, { color: l.fg }]}>{l.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  text: { fontSize: 9, fontWeight: '700' },
});
