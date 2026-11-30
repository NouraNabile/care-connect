import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import ModalHeader from '../components/ModalHeader';
import PatientMini from '../components/PatientMini';
import InfoRow from '../components/InfoRow';
import PrimaryButton from '../components/PrimaryButton';
import { useVisits } from '../context/VisitsContext';
import { COLORS } from '../constants/theme';
import { PATIENT } from '../data/mock';

export default function ConfirmVisit() {
  const router = useRouter();
  const { type, date, start, end } = useLocalSearchParams();
  const { addVisit } = useVisits();

  const confirm = () => {
    // TODO: send the new visit to your API here
    addVisit({ type, date, start, end });
    router.replace({ pathname: '/visit-scheduled', params: { type, date, start, end } });
  };

  return (
    <View style={styles.screen}>
      <ModalHeader title="Confirm Visit" onBack={() => router.back()} />

      <ScrollView contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
        <PatientMini initials={PATIENT.initials} name={PATIENT.name} line={PATIENT.patientId} />

        <View style={styles.card}>
          <InfoRow icon="calendar-outline" label="Date" value={date} />
          <InfoRow icon="time-outline" label="Time" value={`${start} - ${end}`} />
          <InfoRow icon="eye-outline" label="Visit Type" value={type} />
          <View style={styles.reason}>
            <Ionicons name="medkit-outline" size={16} color={COLORS.muted} />
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.reasonLabel}>Reason for Visit</Text>
              <Text style={styles.reasonText}>Regular follow up and review</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <PrimaryButton title="Confirm" onPress={confirm} />
        <PrimaryButton
          title="Back"
          style={styles.outline}
          textStyle={{ color: COLORS.text }}
          onPress={() => router.back()}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.white },
  card: {
    marginTop: 6,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  reason: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 12 },
  reasonLabel: { fontSize: 12, color: COLORS.muted },
  reasonText: { fontSize: 11, color: COLORS.text, marginTop: 3 },
  outline: {
    marginTop: 10,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
});
