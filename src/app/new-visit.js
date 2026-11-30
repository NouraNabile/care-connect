import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import ModalHeader from '../components/ModalHeader';
import PatientMini from '../components/PatientMini';
import SelectField from '../components/SelectField';
import VisitTypeSheet from '../components/VisitTypeSheet';
import Calendar from '../components/Calendar';
import PrimaryButton from '../components/PrimaryButton';
import { COLORS } from '../constants/theme';
import { PATIENT, TODAY } from '../data/mock';
import { formatDate, parseDate } from '../utils/date';

export default function NewVisit() {
  const router = useRouter();
  const [type, setType] = useState('');
  const [date, setDate] = useState(null);
  const [sheet, setSheet] = useState(false);

  return (
    <View style={styles.screen}>
      <ModalHeader title="Schedule New Visit" onClose={() => router.back()} />

      <ScrollView contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
        <PatientMini initials={PATIENT.initials} name={PATIENT.name} line={PATIENT.patientId} />

        <SelectField
          label="Visit Type"
          placeholder="Select visit type"
          value={type}
          onPress={() => setSheet(true)}
        />

        <Text style={styles.label}>Select Date</Text>
        <Calendar selected={date} onSelect={setDate} minDate={parseDate(TODAY)} />
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <PrimaryButton
          title="Select Time"
          disabled={!type || !date}
          onPress={() =>
            router.push({ pathname: '/select-time', params: { type, date: formatDate(date) } })
          }
        />
      </SafeAreaView>

      <VisitTypeSheet
        visible={sheet}
        value={type}
        onClose={() => setSheet(false)}
        onConfirm={(t) => {
          setType(t);
          setSheet(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.white },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
});
