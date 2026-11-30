import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import SummaryRow from '../components/SummaryRow';
import PrimaryButton from '../components/PrimaryButton';
import { COLORS } from '../constants/theme';
import { PATIENT, getVisit } from '../data/mock';

export default function VisitCompleted() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const visit = getVisit(id);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.checkOuter}>
            <View style={styles.checkInner}>
              <Ionicons name="checkmark" size={22} color={COLORS.green} />
            </View>
          </View>
          <Text style={styles.heroTitle}>Visit Completed</Text>
          <Text style={styles.heroSub}>
            {PATIENT.name} • Visit #{visit.number}
          </Text>
          <Text style={styles.heroDate}>
            {visit.date} • {visit.time} - {visit.endTime}
          </Text>
        </View>

        <Text style={styles.summary}>Summary</Text>

        <SummaryRow label="Chief Complaint">{visit.chiefComplaint}</SummaryRow>
        <SummaryRow label="Diagnosis">{visit.diagnosis}</SummaryRow>

        <SummaryRow label="Investigations">
          {visit.investigations.length === 0 ? (
            <Text style={styles.text}>None</Text>
          ) : (
            visit.investigations.map((i) => (
              <View key={i} style={styles.invRow}>
                <View style={styles.dot} />
                <Text style={styles.text}>{i}</Text>
              </View>
            ))
          )}
        </SummaryRow>

        <SummaryRow label="Treatment">
          {visit.treatment.map((t) => (
            <Text key={t} style={styles.text}>
              {t}
            </Text>
          ))}
        </SummaryRow>

        <SummaryRow label="Follow Up">{visit.followUp}</SummaryRow>
        <SummaryRow label="Doctor Notes">{visit.doctorNotes}</SummaryRow>
      </ScrollView>

      <View style={styles.actions}>
        <PrimaryButton
          title="View Full Visit"
          style={styles.outline}
          textStyle={{ color: COLORS.green }}
          onPress={() => router.replace({ pathname: '/patient', params: { id: '1' } })}
        />
        <PrimaryButton
          title="Back to Schedule"
          style={{ marginTop: 10 }}
          onPress={() => router.replace('/schedule')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.white },
  hero: {
    alignItems: 'center',
    padding: 22,
    borderRadius: 16,
    backgroundColor: COLORS.greenLight,
    marginBottom: 24,
  },
  checkOuter: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#D3E3D8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkInner: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: { fontSize: 15, fontWeight: '700', color: COLORS.green, marginTop: 10 },
  heroSub: { fontSize: 11, color: COLORS.muted, marginTop: 6 },
  heroDate: { fontSize: 10, color: COLORS.muted, marginTop: 2 },
  summary: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 16 },
  text: { fontSize: 12, color: COLORS.text, lineHeight: 17 },
  invRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#1E9E5A', marginRight: 8 },
  actions: { padding: 16 },
  outline: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.green },
});
