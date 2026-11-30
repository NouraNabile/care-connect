import React from 'react';
import { View, Text, Modal, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PrimaryButton from './PrimaryButton';
import { COLORS } from '../constants/theme';

// "Note Added Successfully!" sheet with a summary of the saved note
export default function NoteSavedSheet({ visible, note, onViewNotes, onBackToSchedule }) {
  if (!note) return null;
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onViewNotes}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.checkOuter}>
            <View style={styles.checkInner}>
              <Ionicons name="checkmark" size={22} color={COLORS.green} />
            </View>
          </View>
          <Text style={styles.title}>Note Added Successfully!</Text>
          <Text style={styles.sub}>Your note has been saved.</Text>

          <View style={styles.summary}>
            <Text style={styles.summaryLabel}>Note Summary</Text>
            <View style={styles.dateRow}>
              <Ionicons name="calendar-outline" size={11} color={COLORS.muted} />
              <Text style={styles.date}>
                {' '}
                {note.date} • {note.time}
              </Text>
            </View>
            <Text style={styles.noteTitle}>{note.title}</Text>
            <Text style={styles.noteBody} numberOfLines={3}>
              {note.body}
            </Text>
          </View>

          <PrimaryButton
            title="View Notes"
            style={styles.outline}
            textStyle={{ color: COLORS.green }}
            onPress={onViewNotes}
          />
          <PrimaryButton title="Back to Schedule" style={{ marginTop: 10 }} onPress={onBackToSchedule} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.white,
    padding: 20,
    paddingBottom: 30,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  checkOuter: {
    alignSelf: 'center',
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkInner: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { textAlign: 'center', fontSize: 16, fontWeight: '700', color: COLORS.text, marginTop: 12 },
  sub: { textAlign: 'center', fontSize: 11, color: COLORS.muted, marginTop: 4, marginBottom: 16 },
  summary: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 16,
  },
  summaryLabel: { fontSize: 10, color: COLORS.muted, marginBottom: 6 },
  dateRow: { flexDirection: 'row', alignItems: 'center' },
  date: { fontSize: 10, color: COLORS.muted },
  noteTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginTop: 8 },
  noteBody: { fontSize: 11, color: COLORS.text, marginTop: 4, lineHeight: 16 },
  outline: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.green },
});
