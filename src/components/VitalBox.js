import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

export default function VitalBox({ label, value, unit }) {
  return (
    <View style={styles.box}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      {!!unit && <Text style={styles.unit}>{unit}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 8,
    padding: 8,
    marginRight: 8,
  },
  label: { fontSize: 9, color: COLORS.muted },
  value: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginTop: 4 },
  unit: { fontSize: 9, color: COLORS.muted },
});
