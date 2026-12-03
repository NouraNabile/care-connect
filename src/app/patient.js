import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import PatientHeader from '../components/PatientHeader';
import TabBar from '../components/TabBar';
import InfoRow from '../components/InfoRow';
import VisitCard from '../components/VisitCard';
import HistoryTab from '../components/HistoryTab';
import { callNumber, formatNationalPhone } from '../utils/phone';
import { LoadingState, ErrorState } from '../components/StateViews';
import { useAsync } from '../hooks/useAsync';
import { getPatient } from '../services/patientsService';
import { initialsOf } from '../utils/avatar';
import { formatISODate } from '../utils/date';
import InvestigationTab from '../components/InvestigationTab';
import { COLORS } from '../constants/theme';
import { useVisits } from '../context/VisitsContext';

const TABS = ['Overview', 'Visits', 'History', 'Investigation'];

export default function Patient() {
  const router = useRouter();
  const { id, tab: tabParam } = useLocalSearchParams();
  // The patient comes from the id in the route (Schedule, Patient List and Dashboard all pass it).
  // No id -> patient 1 so older links keep working.
  const { data: patient, loading, error, reload } = useAsync(() => getPatient(String(id || '1')), [id]);
  const cap = (t = '') => t.charAt(0).toUpperCase() + t.slice(1);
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
        name={patient?.name || ''}
        initials={patient ? initialsOf(patient.name) : ''}
        subtitle={patient ? `${cap(patient.gender)} • ${patient.age} Years` : ''}
        onBack={() => router.back()}
        onCall={() => callNumber(patient?.phone)}
      />

      <View style={styles.body}>
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message="Could not load this patient" onRetry={reload} />
        ) : (
        <>
        <TabBar tabs={TABS} active={tab} onChange={setTab} />

        {/* History / Investigation manage their own scrolling + loading state */}
        {tab === 'History' && <HistoryTab patientId={patient.id} />}
        {tab === 'Investigation' && <InvestigationTab patient={patient} />}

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
                <InfoRow icon="call-outline" label="Phone Number" value={formatNationalPhone(patient.phone)} />
                <InfoRow icon="calendar-outline" label="Age" value={`${patient.age} Years`} />
                <InfoRow icon="person-outline" label="Gender" value={cap(patient.gender)} />
                <InfoRow icon="time-outline" label="First Visit" value={formatISODate(patient.firstVisitAt)} />
                <InfoRow icon="calendar-number-outline" label="Next Visit" value={formatISODate(patient.nextVisitAt)} />
                <InfoRow icon="card-outline" label="Patient ID" value={patient.code} last />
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
                  onPress={() => router.push({ pathname: '/patient-file', params: { patientId: patient.id } })}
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
        </>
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
