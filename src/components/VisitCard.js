import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StatusBadge from './StatusBadge';
import { COLORS } from '../constants/theme';

export default function VisitCard({ visit, onPress, onEditDate }) {
  const upcoming = visit.status === 'Upcoming';
  const inSession = visit.status === 'In Session';

  const line = upcoming
    ? visit.visitType
    : inSession
    ? 'Chief Complaint: ' + visit.chiefComplaint
    : 'Diagnosis: ' + visit.diagnosis;

  return (
    <TouchableOpacity
      style={[styles.card, upcoming && styles.cardUpcoming]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.icon}>
        <Ionicons name="document-text-outline" size={18} color={COLORS.green} />
      </View>
      <View style={{ flex: 1, marginLeft: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={styles.title}>Visit #{visit.number}</Text>
          {upcoming && (
            <TouchableOpacity style={styles.editChip} onPress={onEditDate} hitSlop={6}>
              <Text style={styles.editText}>Edit Date</Text>
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.meta}>
          {visit.date} • {visit.time}
        </Text>
        <Text style={styles.meta}>{line}</Text>
      </View>
      <View style={{ alignItems: 'flex-end', justifyContent: 'space-between', height: 54 }}>
        <Ionicons name="chevron-forward" size={14} color={COLORS.muted} />
        <StatusBadge status={visit.status} uppercase />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 10,
  },
  cardUpcoming: { borderLeftWidth: 3, borderLeftColor: '#6C4AB6' },
  icon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: COLORS.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  meta: { fontSize: 10, color: COLORS.muted, marginTop: 2 },
  editChip: {
    marginLeft: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: COLORS.orangeLight,
  },
  editText: { fontSize: 8, fontWeight: '700', color: COLORS.orange },
});
