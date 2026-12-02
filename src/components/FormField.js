import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

// The boxed field of the Patient File design: icon | small label (red * when required) | value.
//   - typing field:  pass onChangeText
//   - picker field:  pass onPress (a date / option picker) - the box then behaves like a button
//   - suffix: small text after the value (e.g. "Years")
export default function FormField({
  icon, label, required, value, placeholder, onChangeText, onPress,
  keyboardType, maxLength, suffix, error, autoCapitalize = 'sentences', style,
}) {
  const inner = (
    <View style={[styles.box, !!error && styles.boxError, style]}>
      <Ionicons name={icon} size={17} color={COLORS.muted} />
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={styles.label}>
          {label}
          {required && <Text style={styles.star}> *</Text>}
        </Text>
        {onPress ? (
          <Text style={[styles.value, !value && { color: COLORS.placeholder }]} numberOfLines={1}>
            {value || placeholder}
          </Text>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TextInput
              value={value}
              onChangeText={onChangeText}
              placeholder={placeholder}
              placeholderTextColor={COLORS.placeholder}
              keyboardType={keyboardType}
              maxLength={maxLength}
              autoCapitalize={autoCapitalize}
              style={[styles.value, styles.input]}
            />
            {!!suffix && !!value && <Text style={styles.suffix}>{suffix}</Text>}
          </View>
        )}
      </View>
    </View>
  );

  return (
    <View style={{ marginBottom: 10 }}>
      {onPress ? (
        <TouchableOpacity activeOpacity={0.8} onPress={onPress}>
          {inner}
        </TouchableOpacity>
      ) : (
        inner
      )}
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    minHeight: 52,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
  },
  boxError: { borderColor: COLORS.error },
  label: { fontSize: 9, color: COLORS.muted },
  star: { color: COLORS.error },
  value: { fontSize: 12, color: COLORS.text, marginTop: 2 },
  input: { flex: 1, padding: 0, margin: 0 },
  suffix: { fontSize: 12, color: COLORS.text, marginTop: 2, marginLeft: 4 },
  error: { fontSize: 10, color: COLORS.error, marginTop: 4, marginLeft: 4 },
});
