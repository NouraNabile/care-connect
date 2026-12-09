import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { toMin, fromMin } from '../utils/clinicSettings';
import { minuteLabel } from '../utils/timeline';

// "09:00 AM" with - / + buttons that move it by `step` minutes. value / onChange use 'HH:mm'.
// (A stepper instead of a clock dialog: no extra library, and settings only need 30-minute steps.)
export default function TimeStepper({ label, value, onChange, step = 30 }) {
  const set = (m) => onChange(fromMin(Math.min(Math.max(m, 0), 23 * 60 + 30)));
  const min = toMin(value);
  return (
    <View style={styles.row}>
      {!!label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.box}>
        <TouchableOpacity style={styles.btn} hitSlop={6} onPress={() => set(min - step)}>
          <Ionicons name="remove" size={16} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.value}>{minuteLabel(min)}</Text>
        <TouchableOpacity style={styles.btn} hitSlop={6} onPress={() => set(min + step)}>
          <Ionicons name="add" size={16} color={COLORS.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 },
  label: { fontSize: 11, color: COLORS.muted },
  box: { flexDirection: 'row', alignItems: 'center' },
  btn: { width: 30, height: 30, borderRadius: 8, borderWidth: 1, borderColor: COLORS.cardBorder, alignItems: 'center', justifyContent: 'center' },
  value: { minWidth: 82, textAlign: 'center', fontSize: 12, fontWeight: '700', color: COLORS.text },
});
