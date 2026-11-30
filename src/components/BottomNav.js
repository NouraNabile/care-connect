import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

const ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: 'grid-outline' },
  { key: 'schedule', label: 'Schedule', icon: 'time-outline' },
  { key: 'patients', label: 'Patients', icon: 'people-outline' },
  { key: 'calendar', label: 'Calendar', icon: 'calendar-outline' },
];

export default function BottomNav({ active = 'schedule', onPress }) {
  return (
    <SafeAreaView edges={['bottom']} style={styles.wrap}>
      <View style={styles.row}>
        {ITEMS.map((i) => {
          const on = i.key === active;
          return (
            <TouchableOpacity key={i.key} style={styles.item} onPress={() => onPress?.(i.key)}>
              <Ionicons name={i.icon} size={20} color={on ? COLORS.green : COLORS.muted} />
              <Text style={[styles.label, on && { color: COLORS.green, fontWeight: '700' }]}>
                {i.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.cardBorder },
  row: { flexDirection: 'row', paddingTop: 8, paddingBottom: 4 },
  item: { flex: 1, alignItems: 'center' },
  label: { fontSize: 10, color: COLORS.muted, marginTop: 2 },
});
