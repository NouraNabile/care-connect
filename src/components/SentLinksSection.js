import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import LinkStatusBadge from './LinkStatusBadge';
import { COLORS } from '../constants/theme';
import { formatISODate } from '../utils/date';

// One line summarising what the doctor wants to know: did the patient upload?
function summary(link) {
  if (link.files.length > 0) return `${link.files.length} files uploaded`;
  if (link.status === 'active') return 'Waiting for the patient to upload';
  return 'No files uploaded';
}

// "Sent Links" list under Rays/Labs in the Investigation tab. Hidden when there are none.
// This is how the doctor gets back to a link and checks whether the patient uploaded.
export default function SentLinksSection({ links, onPress }) {
  if (!links || links.length === 0) return null;
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.title}>Sent Links</Text>
      {links.map((l) => (
        <TouchableOpacity key={l.id} style={styles.card} activeOpacity={0.85} onPress={() => onPress(l)}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.id}>{l.id}</Text>
              <View style={{ marginLeft: 8 }}>
                <LinkStatusBadge status={l.status} />
              </View>
            </View>
            <Text style={styles.meta}>
              {formatISODate(l.createdAt)} • {summary(l)}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={COLORS.muted} />
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 12, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 8,
  },
  id: { fontSize: 11, fontWeight: '700', color: COLORS.text },
  meta: { fontSize: 9, color: COLORS.muted, marginTop: 4 },
});
