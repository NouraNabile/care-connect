import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

// Two-option switch (History | Investigation): the active side is filled dark green.
export default function SegmentedToggle({ options, value, onChange }) {
  return (
    <View style={styles.wrap}>
      {options.map((o) => {
        const on = o === value;
        return (
          <TouchableOpacity key={o} style={[styles.item, on && styles.on]} activeOpacity={0.85} onPress={() => onChange(o)}>
            <Text style={[styles.text, on && styles.textOn]}>{o}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', borderRadius: 8, borderWidth: 1, borderColor: COLORS.cardBorder, overflow: 'hidden' },
  item: { flex: 1, height: 38, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.white },
  on: { backgroundColor: COLORS.green },
  text: { fontSize: 11, fontWeight: '700', color: COLORS.text },
  textOn: { color: COLORS.white },
});
