import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import TabBar from '../components/TabBar';
import StatusBadge from '../components/StatusBadge';
import VitalBox from '../components/VitalBox';
import EmptyState from '../components/EmptyState';
import PrimaryButton from '../components/PrimaryButton';
import NoteModal from '../components/NoteModal';
import { COLORS } from '../constants/theme';
import { PATIENT, getVisit } from '../data/mock';

const TABS = ['Overview', 'History', 'Investigations'];
const SUB_TABS = ['Diagnosis', 'Treatment', 'Notes'];

export default function Visit() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const visit = getVisit(id);

  const [tab, setTab] = useState('Overview');
  const [sub, setSub] = useState('Diagnosis');
  const [note, setNote] = useState(visit.quickNote || '');
  const [noteOpen, setNoteOpen] = useState(false);

  const endVisit = () => router.replace({ pathname: '/visit-completed', params: { id: visit.id } });

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: COLORS.white }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
            <Ionicons name="chevron-back" size={22} color={COLORS.text} />
          </TouchableOpacity>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={styles.name}>{PATIENT.name}</Text>
            <Text style={styles.mrn}>MRN: {PATIENT.mrn}</Text>
          </View>
          <TouchableOpacity style={styles.endBtn} onPress={endVisit}>
            <Text style={styles.endText}>End Visit</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <View style={styles.sessionRow}>
        <Text style={styles.sessionText}>
          Visit #{visit.number} • Started {visit.time}
        </Text>
        <StatusBadge status="In Session" />
      </View>

      <TabBar tabs={TABS} active={tab} onChange={setTab} />

      {tab === 'Overview' ? (
        <>
          <View style={{ paddingHorizontal: 16 }}>
            <TabBar tabs={SUB_TABS} active={sub} onChange={setSub} small />
          </View>

          <ScrollView contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
            {sub === 'Diagnosis' && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Visit Overview</Text>

                <Text style={styles.label}>Chief Complaint</Text>
                <Text style={styles.value}>{visit.complaintDetails}</Text>

                <Text style={[styles.label, { marginTop: 14 }]}>Vital Signs</Text>
                <View style={styles.vitals}>
                  <VitalBox label="BP" value={visit.vitals.bp} unit="mmHg" />
                  <VitalBox label="HR" value={visit.vitals.hr} unit="bpm" />
                  <VitalBox label="Temp" value={`${visit.vitals.temp} °C`} />
                </View>

                <View style={styles.noteBox}>
                  <Text style={styles.label}>Doctor Note (Quick)</Text>
                  <Text style={styles.value}>{note || 'No notes yet'}</Text>
                </View>

                <Text style={[styles.label, { marginTop: 14 }]}>Follow Up</Text>
                <Text style={styles.value}>{visit.followUp}</Text>
              </View>
            )}

            {sub === 'Treatment' && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Treatment</Text>
                {visit.treatment.map((t) => (
                  <Text key={t} style={[styles.value, { marginBottom: 6 }]}>
                    • {t}
                  </Text>
                ))}
              </View>
            )}

            {sub === 'Notes' && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Notes</Text>
                <Text style={styles.value}>{note || 'No notes yet'}</Text>
              </View>
            )}
          </ScrollView>
        </>
      ) : (
        <EmptyState text={`${tab} will appear here`} />
      )}

      <View style={{ flex: 1 }} />
      <SafeAreaView edges={['bottom']} style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <PrimaryButton title="Add Note" onPress={() => setNoteOpen(true)} />
      </SafeAreaView>

      <NoteModal
        visible={noteOpen}
        initialValue={note}
        onClose={() => setNoteOpen(false)}
        onSave={(t) => {
          setNote(t);
          setNoteOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.white },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  name: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  mrn: { fontSize: 10, color: COLORS.muted, marginTop: 2 },
  endBtn: {
    borderWidth: 1,
    borderColor: COLORS.error,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  endText: { color: COLORS.error, fontSize: 11, fontWeight: '700' },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sessionText: { fontSize: 12, color: COLORS.text },
  card: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  cardTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  label: { fontSize: 10, color: COLORS.muted, marginBottom: 4 },
  value: { fontSize: 12, color: COLORS.text, lineHeight: 17 },
  vitals: { flexDirection: 'row', marginTop: 4 },
  noteBox: {
    marginTop: 14,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
});
