import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../constants/theme';

// icon: optional Ionicons name shown before the title (e.g. 'link-outline')
export default function PrimaryButton({ title, onPress, disabled = false, style, textStyle, icon }) {
  return (
    <TouchableOpacity
      style={[styles.button, disabled && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
    >
      {!!icon && (
        <Ionicons name={icon} size={16} color={textStyle?.color || COLORS.white} style={{ marginRight: 8 }} />
      )}
      <Text style={[styles.text, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: RADIUS.button,
    backgroundColor: COLORS.green,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.5 },
  text: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
});
