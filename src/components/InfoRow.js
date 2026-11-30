import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

export default function InfoRow({ icon, label, value, last = false }) {
  return (
    <View style={[styles.row, !last && styles.border]}>
      <Ionicons name={icon} size={16} color={COLORS.muted} />
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  border: { borderBottomWidth: 1, borderBottomColor: COLORS.cardBorder },
  label: { flex: 1, marginLeft: 10, fontSize: 12, color: COLORS.muted },
  value: { fontSize: 12, fontWeight: '600', color: COLORS.text },
});
