import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Avatar from './Avatar';
import { initialsOf, avatarColor } from '../utils/avatar';
import { formatISODate } from '../utils/date';
import { COLORS } from '../constants/theme';

// Row of the Patient List: avatar | name + New/Existing | LAST VISIT date.
export default function PatientListItem({ patient, onPress }) {
  const isNew = patient.patientType === 'new';
  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={styles.row}>
      <Avatar initials={initialsOf(patient.name)} color={avatarColor(patient.id)} size={40} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={styles.name}>{patient.name}</Text>
        <Text style={[styles.type, isNew && { color: COLORS.completed, fontWeight: '700' }]}>
          {isNew ? 'New Patient' : 'Existing Patient'}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={styles.lastLabel}>LAST VISIT</Text>
        <Text style={styles.lastDate}>{formatISODate(patient.lastVisitAt)}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  name: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  type: { fontSize: 10, color: COLORS.muted, marginTop: 3 },
  lastLabel: { fontSize: 7, color: COLORS.muted, letterSpacing: 0.5 },
  lastDate: { fontSize: 10, color: COLORS.text, marginTop: 2 },
});
