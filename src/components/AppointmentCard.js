import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Avatar from './Avatar';
import StatusBadge from './StatusBadge';
import { initialsOf, avatarColor } from '../utils/avatar';
import { formatISOTime } from '../utils/date';
import { STATUS_LABEL, cap } from '../utils/visitTypes';
import { COLORS } from '../constants/theme';

export default function AppointmentCard({ item, onPress }) {
  const active = item.status === 'in_session';
  return (
    <View style={styles.row}>
      <Text style={styles.time}>{formatISOTime(item.start)}</Text>
      <TouchableOpacity
        style={[styles.card, active && styles.cardActive]}
        onPress={onPress}
        activeOpacity={0.85}
      >
        <Avatar initials={item.initials || initialsOf(item.name)} color={item.color || avatarColor(item.patientId || item.id)} />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.meta}>
            {item.age} Y • {cap(item.gender)}
          </Text>
        </View>
        <StatusBadge status={STATUS_LABEL[item.status]} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  time: { width: 52, fontSize: 10, color: COLORS.muted },
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  cardActive: { backgroundColor: COLORS.greenLight, borderColor: COLORS.greenLight },
  name: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  meta: { fontSize: 10, color: COLORS.muted, marginTop: 2 },
});
