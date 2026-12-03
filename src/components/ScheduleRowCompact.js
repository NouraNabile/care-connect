import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Avatar from './Avatar';
import { initialsOf, avatarColor } from '../utils/avatar';
import { formatISOTime } from '../utils/date';
import { COLORS } from '../constants/theme';

// One line of "Today's Schedule" on the dashboard: time | avatar + name | visit type.
export default function ScheduleRowCompact({ item, onPress, last }) {
  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={[styles.row, !last && styles.line]}>
      <Text style={styles.time}>{formatISOTime(item.start)}</Text>
      <Avatar initials={initialsOf(item.name)} color={avatarColor(item.patientId)} size={30} />
      <Text style={styles.name} numberOfLines={1}>
        {item.name}
      </Text>
      <Text style={styles.type}>{item.visitType}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  line: { borderBottomWidth: 1, borderBottomColor: COLORS.cardBorder },
  time: { width: 62, fontSize: 10, color: COLORS.muted },
  name: { flex: 1, fontSize: 12, fontWeight: '700', color: COLORS.text, marginLeft: 10 },
  type: { fontSize: 10, color: COLORS.muted },
});
