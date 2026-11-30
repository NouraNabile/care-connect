import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { formatISODate } from '../utils/date';

// Icon per API `type`. Unknown types fall back to a document icon so a new
// type added by the backend never crashes the screen.
const ICONS = {
  startVisit: 'calendar-outline',
  medication: 'document-text-outline',
  chronic: 'medkit-outline',
  sensitivity: 'sunny-outline',
  diagnosis: 'clipboard-outline',
  nextVisit: 'calendar-number-outline',
  treatment: 'reader-outline',
};

// A read-only "field" like the design: icon, small label with a red *, value below.
export default function HistoryItem({ item }) {
  const value = item.valueKind === 'date' ? formatISODate(item.value) : item.value;
  return (
    <View style={styles.box}>
      <Ionicons name={ICONS[item.type] || 'document-text-outline'} size={18} color={COLORS.muted} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={styles.label}>
          {item.title} <Text style={styles.star}>*</Text>
        </Text>
        <Text style={styles.value}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
    marginBottom: 10,
  },
  label: { fontSize: 10, color: COLORS.muted },
  star: { color: COLORS.error },
  value: { fontSize: 12, color: COLORS.text, marginTop: 3, lineHeight: 17 },
});
