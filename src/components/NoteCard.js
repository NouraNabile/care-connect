import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import FileRow from './FileRow';
import { COLORS } from '../constants/theme';

export default function NoteCard({ note, onEdit, onDelete }) {
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text style={styles.title}>{note.title}</Text>
        <TouchableOpacity onPress={onEdit} hitSlop={10}>
          <Ionicons name="create-outline" size={18} color={COLORS.text} />
        </TouchableOpacity>
      </View>
      <View style={styles.dateRow}>
        <Ionicons name="calendar-outline" size={11} color={COLORS.muted} />
        <Text style={styles.date}>
          {' '}
          {note.date} • {note.time}
        </Text>
      </View>

      <View style={styles.divider} />
      <Text style={styles.body}>{note.body}</Text>

      {!!note.attachment && (
        <>
          <Text style={styles.sectionLabel}>Attachments</Text>
          <FileRow name={note.attachment.name} meta={note.attachment.meta} onDownload={() => {}} />
        </>
      )}

      <View style={styles.footer}>
        <View>
          <Text style={styles.sectionLabel}>Created by</Text>
          <Text style={styles.by}>{note.createdBy}</Text>
        </View>
        <TouchableOpacity onPress={onDelete} hitSlop={10}>
          <Ionicons name="trash-outline" size={18} color={COLORS.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
    marginBottom: 14,
  },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  dateRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  date: { fontSize: 10, color: COLORS.muted },
  divider: { height: 1, backgroundColor: COLORS.cardBorder, marginVertical: 12 },
  body: { fontSize: 11, color: COLORS.text, lineHeight: 17 },
  sectionLabel: { fontSize: 10, color: COLORS.muted, marginTop: 14, marginBottom: 6 },
  by: { fontSize: 11, fontWeight: '600', color: COLORS.text },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
});
