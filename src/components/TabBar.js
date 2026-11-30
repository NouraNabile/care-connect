import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

// tabs: array of strings. Underlined active tab.
export default function TabBar({ tabs, active, onChange, small = false }) {
  return (
    <View style={styles.row}>
      {tabs.map((t) => {
        const on = t === active;
        return (
          <TouchableOpacity key={t} style={styles.tab} onPress={() => onChange(t)}>
            <Text style={[styles.text, small && { fontSize: 11 }, on && styles.textOn]}>{t}</Text>
            <View style={[styles.line, on && styles.lineOn]} />
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: COLORS.cardBorder },
  tab: { flex: 1, alignItems: 'center', paddingTop: 12 },
  text: { fontSize: 12, color: COLORS.muted, paddingBottom: 10 },
  textOn: { color: COLORS.green, fontWeight: '700' },
  line: { height: 2, alignSelf: 'stretch', backgroundColor: 'transparent' },
  lineOn: { backgroundColor: COLORS.green },
});
