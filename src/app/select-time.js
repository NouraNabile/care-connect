import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import ModalHeader from '../components/ModalHeader';
import PatientMini from '../components/PatientMini';
import TimeSlotRow from '../components/TimeSlotRow';
import PrimaryButton from '../components/PrimaryButton';
import { COLORS } from '../constants/theme';
import { PATIENT, TIME_SLOTS } from '../data/mock';

export default function SelectTime() {
  const router = useRouter();
  const { type, date } = useLocalSearchParams();
  const [slotId, setSlotId] = useState(null);
  const slot = TIME_SLOTS.find((s) => s.id === slotId);

  return (
    <View style={styles.screen}>
      <ModalHeader title="Select Time" align="left" onBack={() => router.back()} />

      <ScrollView contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
        <PatientMini initials={PATIENT.initials} name={PATIENT.name} line={PATIENT.patientId} />

        <Text style={styles.label}>Date</Text>
        <View style={styles.dateRow}>
          <Text style={styles.date}>{date}</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.edit}>Edit Date</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.label, { marginTop: 20, marginBottom: 12 }]}>Available Time Slots</Text>
        {/* TODO: load free slots for the selected date from your API */}
        {TIME_SLOTS.map((s) => (
          <TimeSlotRow key={s.id} slot={s} selected={s.id === slotId} onPress={() => setSlotId(s.id)} />
        ))}
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <PrimaryButton
          title="Continue"
          disabled={!slot}
          onPress={() =>
            router.push({
              pathname: '/confirm-visit',
              params: { type, date, start: slot.start, end: slot.end },
            })
          }
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.white },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  dateRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  date: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  edit: { fontSize: 11, fontWeight: '700', color: COLORS.gold },
});
