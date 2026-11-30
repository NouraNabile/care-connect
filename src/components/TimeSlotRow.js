import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

export default function TimeSlotRow({ slot, selected, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.row, selected && styles.rowOn]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={[styles.radio, selected && styles.radioOn]}>
        {selected && <View style={styles.dot} />}
      </View>
      <Text style={styles.text}>
        {slot.start} - {slot.end}
      </Text>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>Free</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
    marginBottom: 10,
  },
  rowOn: { borderColor: COLORS.green, backgroundColor: COLORS.greenLight },
  radio: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: COLORS.green },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.green },
  text: { flex: 1, marginLeft: 10, fontSize: 12, color: COLORS.text },
  badge: { backgroundColor: COLORS.completedLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeText: { fontSize: 9, fontWeight: '700', color: COLORS.completed },
});
