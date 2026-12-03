import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import GreenHeader from '../components/GreenHeader';
import PeriodSelect from '../components/PeriodSelect';
import DonutChart from '../components/DonutChart';
import { LoadingState, ErrorState } from '../components/StateViews';
import { useAsync } from '../hooks/useAsync';
import { getPatientsSummary } from '../services/dashboardService';
import { RANGES, percentages } from '../utils/stats';
import { COLORS } from '../constants/theme';

// Detail of the dashboard "Patients Summary" card. (The duplicate "Patient Breakdown" bars were
// removed on purpose: they repeated the two cards.)
export default function PatientsSummary() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [range, setRange] = useState(RANGES.some((r) => r.value === params.range) ? params.range : 'month');
  const { data, error, reload } = useAsync(() => getPatientsSummary(range), [range]);
  const pct = data ? percentages([data.newPatients, data.existingPatients]) : [0, 0];

  return (
    <View style={styles.screen}>
      <GreenHeader title="Patients Summary" onBack={() => router.back()} />
      <ScrollView style={styles.body} contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
        <PeriodSelect variant="box" value={range} onChange={setRange} />

        {error ? (
          <ErrorState onRetry={reload} />
        ) : !data ? (
          <LoadingState />
        ) : (
          <>
            <View style={{ alignItems: 'center', marginVertical: 28 }}>
              <DonutChart
                size={200}
                strokeWidth={26}
                segments={[
                  { value: data.newPatients, color: COLORS.green },
                  { value: data.existingPatients, color: COLORS.gold },
                ]}
              >
                <Text style={styles.total}>{data.totalPatients}</Text>
                <Text style={styles.totalLabel}>Total Patients</Text>
              </DonutChart>
              {data.totalPatients === 0 && <Text style={styles.empty}>No patients in this period</Text>}
            </View>

            <View style={{ flexDirection: 'row' }}>
              <Box icon="person-add-outline" tint={COLORS.greenLight} color={COLORS.green} value={data.newPatients} label="New Patients" pct={pct[0]} />
              <View style={{ width: 12 }} />
              <Box icon="people-outline" tint="#FBF3DD" color={COLORS.gold} value={data.existingPatients} label="Existing Patients" pct={pct[1]} />
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function Box({ icon, tint, color, value, label, pct }) {
  return (
    <View style={styles.box}>
      <View style={[styles.iconCircle, { backgroundColor: tint }]}>
        <Ionicons name={icon} size={16} color={color} />
      </View>
      <Text style={styles.boxValue}>{value}</Text>
      <Text style={styles.boxLabel}>{label}</Text>
      <Text style={[styles.boxPct, { color }]}>{pct}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.green },
  body: { flex: 1, backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, marginTop: 4 },
  total: { fontSize: 34, fontWeight: '700', color: COLORS.text },
  totalLabel: { fontSize: 11, color: COLORS.muted, marginTop: 2 },
  empty: { fontSize: 11, color: COLORS.muted, marginTop: 14 },
  box: { flex: 1, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: COLORS.cardBorder },
  iconCircle: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  boxValue: { fontSize: 22, fontWeight: '700', color: COLORS.text, marginTop: 10 },
  boxLabel: { fontSize: 10, color: COLORS.muted, marginTop: 2 },
  boxPct: { fontSize: 11, fontWeight: '700', marginTop: 6 },
});
