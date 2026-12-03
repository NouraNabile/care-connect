import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

const MAP = {
  'In Session': { bg: COLORS.greenLight, fg: COLORS.green },
  Waiting: { bg: COLORS.orangeLight, fg: COLORS.orange },
  Completed: { bg: COLORS.completedLight, fg: COLORS.completed },
  Upcoming: { bg: '#E3EEFB', fg: '#1F5FA8' },
  'No-show': { bg: '#FDE8E6', fg: COLORS.error },
};

export default function StatusBadge({ status, uppercase = false }) {
  const c = MAP[status] || MAP.Waiting;
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <Text style={[styles.text, { color: c.fg }]}>{uppercase ? status.toUpperCase() : status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  text: { fontSize: 9, fontWeight: '700' },
});
