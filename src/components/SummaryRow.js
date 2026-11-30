import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

export default function SummaryRow({ label, children }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <View style={{ flex: 1 }}>
        {typeof children === 'string' ? <Text style={styles.value}>{children}</Text> : children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: 14 },
  label: { width: 100, fontSize: 12, fontWeight: '700', color: COLORS.text },
  value: { fontSize: 12, color: COLORS.text, lineHeight: 17 },
});
