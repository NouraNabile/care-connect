import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

// Secondary buttons next to PrimaryButton.
//   variant 'outline' -> white with a green border   (Send Reminder)
//   variant 'danger'  -> light red                   (Cancel Link)
export default function OutlineButton({ title, onPress, disabled = false, variant = 'outline', style }) {
  const danger = variant === 'danger';
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled}
      onPress={onPress}
      style={[styles.btn, danger ? styles.danger : styles.outline, disabled && { opacity: 0.5 }, style]}
    >
      <Text style={[styles.text, { color: danger ? COLORS.error : COLORS.green }]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: { height: 46, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  outline: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.cardBorder },
  danger: { backgroundColor: '#FDECEA' },
  text: { fontSize: 13, fontWeight: '700' },
});
