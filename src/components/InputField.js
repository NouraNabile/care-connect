import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../constants/theme';

export default function InputField({
  label,
  icon,
  placeholder,
  secure = false,
  value,
  onChangeText,
  keyboardType,
  error,
}) {
  const [hidden, setHidden] = useState(secure);

  return (
    <View style={{ marginBottom: 18 }}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.box, !!error && { borderColor: COLORS.error }]}>
        <Ionicons name={icon} size={20} color={COLORS.green} />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={COLORS.placeholder}
          secureTextEntry={hidden}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          autoCapitalize="none"
        />
        {secure && (
          <TouchableOpacity onPress={() => setHidden(!hidden)} hitSlop={8}>
            <Ionicons
              name={hidden ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={COLORS.placeholder}
            />
          </TouchableOpacity>
        )}
      </View>
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.input,
    paddingHorizontal: 14,
    height: 50,
    backgroundColor: COLORS.white,
  },
  input: { flex: 1, marginLeft: 10, fontSize: 13, color: COLORS.text },
  error: { color: COLORS.error, fontSize: 11, marginTop: 4 },
});
