import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import OptionSheet from './OptionSheet';
import { RANGES, rangeLabel } from '../utils/stats';
import { COLORS } from '../constants/theme';

// Period picker: Today / This Week / This Month (opens a bottom list).
//   variant 'link' -> small text for card headers      variant 'box' -> full-width white box
//   label          overrides the shown text (e.g. "Today, 22 May 2026")
export default function PeriodSelect({ value, onChange, variant = 'link', label, style }) {
  const [open, setOpen] = useState(false);
  const box = variant === 'box';
  return (
    <>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => setOpen(true)}
        style={[box ? styles.box : styles.link, style]}
        hitSlop={box ? undefined : 8}
      >
        <Text style={[box ? styles.boxText : styles.linkText]}>{label || rangeLabel(value)}</Text>
        <Ionicons name="chevron-down" size={box ? 16 : 12} color={COLORS.muted} style={{ marginLeft: 6 }} />
      </TouchableOpacity>
      <OptionSheet
        visible={open}
        title="Period"
        options={RANGES}
        selected={value}
        onSelect={(v) => {
          onChange(v);
          setOpen(false);
        }}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  link: { flexDirection: 'row', alignItems: 'center' },
  linkText: { fontSize: 10, color: COLORS.muted },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
  },
  boxText: { fontSize: 12, fontWeight: '700', color: COLORS.text, flex: 1 },
});
