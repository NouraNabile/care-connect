import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import PatientHeader from '../components/PatientHeader';
import TabBar from '../components/TabBar';
import InfoRow from '../components/InfoRow';
import VisitCard from '../components/VisitCard';
import HistoryTab from '../components/HistoryTab';
import { callNumber } from '../utils/phone';
import InvestigationTab from '../components/InvestigationTab';
import { COLORS } from '../constants/theme';
import { useVisits } from '../context/VisitsContext';
import { PATIENT } from '../data/mock';

const TABS = ['Overview', 'Visits', 'History', 'Investigation'];

export default function Patient() {
  const router = useRouter();
  const { tab: tabParam } = useLocalSearchParams();
  const { visits } = useVisits();
  const [tab, setTab] = useState(TABS.includes(tabParam) ? tabParam : 'Overview');
  const lastCompleted = visits.find((v) => v.status === 'Completed');

  const openVisit = (v) => {
    if (v.status === 'Upcoming') return; // TODO: open upcoming visit details
    router.push({
      pathname: v.status === 'In Session' ? '/visit' : '/visit-completed',
      params: { id: v.id },
    });
  };

  return (
    <View style={styles.screen}>
      <PatientHeader
        name={PATIENT.name}
        initials={PATIENT.initials}
        subtitle={`${PATIENT.gender} • ${PATIENT.age} Years`}
        onBack={() => router.back()}
        onCall={() => callNumber(PATIENT.phone)}
      />

      <View style={styles.body}>
        <TabBar tabs={TABS} active={tab} onChange={setTab} />

        {/* History / Investigation manage their own scrolling + loading state */}
        {tab === 'History' && <HistoryTab patientId={PATIENT.id} />}
        {tab === 'Investigation' && <InvestigationTab patient={PATIENT} />}

        {(tab === 'Overview' || tab === 'Visits') && (
        <ScrollView contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
          {tab === 'Overview' && (
            <>
              <View style={styles.sectionRow}>
                <Text style={styles.section}>Patient Information</Text>
                <TouchableOpacity style={styles.editBtn}>
                  <Ionicons name="create-outline" size={12} color={COLORS.muted} />
                  <Text style={styles.editText}> Edit</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.card}>
                <InfoRow icon="call-outline" label="Phone Number" value={PATIENT.phone} />
                <InfoRow icon="calendar-outline" label="Age" value={`${PATIENT.age} Years`} />
                <InfoRow icon="person-outline" label="Gender" value={PATIENT.gender} />
                <InfoRow icon="time-outline" label="First Visit" value={PATIENT.firstVisit} />
                <InfoRow icon="calendar-number-outline" label="Next Visit" value={PATIENT.nextVisit} />
                <InfoRow icon="card-outline" label="Patient ID" value={PATIENT.patientId} last />
              </View>

              <Text style={[styles.section, { marginTop: 20, marginBottom: 10 }]}>Visit Summary</Text>
              <View style={styles.statsRow}>
                <View style={[styles.stat, { marginRight: 10 }]}>
                  <Text style={styles.statLabel}>Total Visits</Text>
                  <Text style={styles.statValue}>{visits.filter((v) => v.status !== 'Upcoming').length}</Text>
                </View>
                <View style={styles.stat}>
                  <Text style={styles.statLabel}>Last Visit</Text>
                  <Text style={styles.statValue}>{lastCompleted?.date}</Text>
                </View>
              </View>
            </>
          )}

          {tab === 'Visits' && (
            <>
              <View style={[styles.sectionRow, { marginBottom: 14 }]}>
                <Text style={styles.section}>Visits History</Text>
                <TouchableOpacity
                  style={styles.newBtn}
                  activeOpacity={0.85}
                  onPress={() => router.push('/new-visit')}
                >
                  <Ionicons name="add" size={14} color={COLORS.white} />
                  <Text style={styles.newText}> New Visit</Text>
                </TouchableOpacity>
              </View>
              {visits.map((v) => (
                <VisitCard
                  key={v.id}
                  visit={v}
                  onPress={() => openVisit(v)}
                  onEditDate={() => router.push('/new-visit')}
                />
              ))}
            </>
          )}

        </ScrollView>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.green },
  body: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
    marginTop: 4,
  },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  section: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: COLORS.bg,
  },
  editText: { fontSize: 11, color: COLORS.muted },
  card: {
    marginTop: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  statsRow: { flexDirection: 'row' },
  stat: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  statLabel: { fontSize: 11, color: COLORS.muted },
  statValue: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginTop: 6 },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.green,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  newText: { fontSize: 11, fontWeight: '700', color: COLORS.white },
});
