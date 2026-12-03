import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import GreenHeader from '../components/GreenHeader';
import PeriodSelect from '../components/PeriodSelect';
import LineChart from '../components/LineChart';
import ChangeBadge from '../components/ChangeBadge';
import { LoadingState, ErrorState } from '../components/StateViews';
import { useAsync } from '../hooks/useAsync';
import { getVisitTrends } from '../services/dashboardService';
import { COMPARE_LABEL, RANGES } from '../utils/stats';
import { COLORS } from '../constants/theme';

// Detail of the dashboard "Visit Trends" card: total + change, chart with axes (tap a point to
// see its value), and the New Visits / Follow Ups split.
// (The Figma header of this screen says "Patients Summary" - looks like a copy slip, so it says "Visit Trends".)
export default function VisitTrends() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [range, setRange] = useState(RANGES.some((r) => r.value === params.range) ? params.range : 'month');
  const { data: t, error, reload } = useAsync(() => getVisitTrends(range), [range]);
  const compare = COMPARE_LABEL[range];

  return (
    <View style={styles.screen}>
      <GreenHeader title="Visit Trends" onBack={() => router.back()} />
      <ScrollView style={styles.body} contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
        <PeriodSelect variant="box" value={range} onChange={setRange} />

        {error ? (
          <ErrorState onRetry={reload} />
        ) : !t ? (
          <LoadingState />
        ) : (
          <>
            <View style={styles.top}>
              <View>
                <Text style={styles.label}>Total Visits</Text>
                <Text style={styles.big}>{t.totalVisits}</Text>
              </View>
              <ChangeBadge current={t.totalVisits} previous={t.previousTotalVisits} compare={compare} />
            </View>

            {t.totalVisits === 0 ? (
              <Text style={styles.empty}>No visits in this period</Text>
            ) : (
              <LineChart points={t.points} granularity={t.granularity} height={230} showAxes interactive />
            )}

            <View style={{ flexDirection: 'row', marginTop: 20 }}>
              <Split label="New Visits" current={t.newVisits} previous={t.previousNewVisits} compare={compare} />
              <View style={{ width: 12 }} />
              <Split label="Follow Ups" current={t.followUps} previous={t.previousFollowUps} compare={compare} />
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function Split({ label, current, previous, compare }) {
  return (
    <View style={styles.split}>
      <Text style={styles.splitLabel}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 6 }}>
        <Text style={styles.splitValue}>{current}</Text>
        <ChangeBadge current={current} previous={previous} compare={compare} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.green },
  body: { flex: 1, backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, marginTop: 4 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginVertical: 18 },
  label: { fontSize: 11, color: COLORS.muted },
  big: { fontSize: 34, fontWeight: '700', color: COLORS.text, marginTop: 2 },
  empty: { fontSize: 11, color: COLORS.muted, textAlign: 'center', paddingVertical: 60 },
  split: { flex: 1, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: COLORS.cardBorder },
  splitLabel: { fontSize: 10, color: COLORS.muted },
  splitValue: { fontSize: 22, fontWeight: '700', color: COLORS.text },
});
