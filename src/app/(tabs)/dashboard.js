import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import GreenHeader from '../../components/GreenHeader';
import PeriodSelect from '../../components/PeriodSelect';
import StatCard from '../../components/StatCard';
import DonutChart from '../../components/DonutChart';
import LineChart from '../../components/LineChart';
import ChangeBadge from '../../components/ChangeBadge';
import ScheduleRowCompact from '../../components/ScheduleRowCompact';
import { LoadingState, ErrorState } from '../../components/StateViews';
import { useAsync } from '../../hooks/useAsync';
import { useRefreshOnFocus } from '../../hooks/useRefreshOnFocus';
import { getOverview, getPatientsSummary, getVisitTrends } from '../../services/dashboardService';
import { getAppointments } from '../../services/scheduleService';
import { COMPARE_LABEL, percentages, rangeLabel } from '../../utils/stats';
import { formatDate, toYMD } from '../../utils/date';
import { COLORS } from '../../constants/theme';

// Tab 1 - Dashboard. Every widget loads on its own (own loading / error / empty state) and the three
// period selectors are independent: the top one drives the Overview cards, the other two their own card.
export default function Dashboard() {
  const router = useRouter();
  const [range, setRange] = useState('today');
  const [summaryRange, setSummaryRange] = useState('month');
  const [trendRange, setTrendRange] = useState('month');

  const overview = useAsync(() => getOverview(range), [range]);
  const summary = useAsync(() => getPatientsSummary(summaryRange), [summaryRange]);
  const trends = useAsync(() => getVisitTrends(trendRange), [trendRange]);
  const today = useAsync(() => getAppointments(toYMD(new Date())), []);

  // coming back from Patient File / Patient: refresh everything
  const reloadAll = useCallback(() => {
    overview.reload();
    summary.reload();
    trends.reload();
    today.reload();
  }, [overview.reload, summary.reload, trends.reload, today.reload]); // eslint-disable-line react-hooks/exhaustive-deps
  useRefreshOnFocus(reloadAll);

  const o = overview.data;
  const caption = rangeLabel(range);
  const pctSummary = summary.data ? percentages([summary.data.newPatients, summary.data.existingPatients]) : [0, 0];
  const t = trends.data;

  return (
    <View style={styles.screen}>
      <GreenHeader
        title="Dashboard"
        right={
          <Ionicons
            name="notifications-outline"
            size={20}
            color={COLORS.white}
          />
        }
      />

      <ScrollView
        style={styles.body}
        contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
        showsVerticalScrollIndicator={false}
      >
        <PeriodSelect
          variant="box"
          value={range}
          onChange={setRange}
          label={
            range === "today" ? `Today, ${formatDate(new Date())}` : caption
          }
        />

        {/* ---------- overview ---------- */}
        <Text style={styles.overview}>OVERVIEW</Text>
        {overview.error ? (
          <ErrorState onRetry={overview.reload} />
        ) : (
          <>
            <View style={styles.row}>
              <StatCard
                label="Total Visits"
                value={o?.totalVisits}
                caption={caption}
              />
              <View style={{ width: 10 }} />
              <StatCard
                label="New Patients"
                value={o?.newPatients}
                caption={caption}
              />
            </View>
            <View style={[styles.row, { marginTop: 10 }]}>
              <StatCard
                label="Follow Ups"
                value={o?.followUps}
                caption={caption}
              />
              <View style={{ width: 10 }} />
              <StatCard
                label="Total Investigations"
                value={o?.totalInvestigations}
                caption={caption}
              />
            </View>
          </>
        )}

        {/* ---------- patients summary ---------- */}
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <Text style={styles.cardTitle}>Patients Summary</Text>
            <PeriodSelect value={summaryRange} onChange={setSummaryRange} />
          </View>
          {summary.error ? (
            <ErrorState onRetry={summary.reload} />
          ) : !summary.data ? (
            <LoadingState />
          ) : (
            <View style={styles.summaryRow}>
              <DonutChart
                size={104}
                strokeWidth={14}
                segments={[
                  // استخدام Number() || 0 يضمن عدم مرور undefined أو null
                  {
                    value: Number(summary.data.newPatients) || 0,
                    color: COLORS.green,
                  },
                  {
                    value: Number(summary.data.existingPatients) || 0,
                    color: COLORS.gold,
                  },
                ]}
              >
                <Text style={styles.donutTotal}>
                  {Number(summary.data.totalPatients) || 0}
                </Text>
                <Text style={styles.donutCaption}>TOTAL PATIENTS</Text>
              </DonutChart>
              <View style={{ flex: 1, marginLeft: 18 }}>
                <Legend
                  color={COLORS.green}
                  label="New Patients"
                  count={summary.data.newPatients}
                  pct={pctSummary[0]}
                />
                <Legend
                  color={COLORS.gold}
                  label="Existing Patients"
                  count={summary.data.existingPatients}
                  pct={pctSummary[1]}
                />
              </View>
            </View>
          )}
          <TouchableOpacity
            style={styles.viewDetails}
            onPress={() =>
              router.push({
                pathname: "/patients-summary",
                params: { range: summaryRange },
              })
            }
          >
            <Text style={styles.viewDetailsText}>View Details</Text>
          </TouchableOpacity>
        </View>

        {/* ---------- visit trends (the whole card opens the detail screen) ---------- */}
        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.card}
          onPress={() =>
            router.push({
              pathname: "/visit-trends",
              params: { range: trendRange },
            })
          }
        >
          <View style={styles.cardHead}>
            <Text style={styles.cardTitle}>Visit Trends</Text>
            <PeriodSelect value={trendRange} onChange={setTrendRange} />
          </View>
          {trends.error ? (
            <ErrorState onRetry={trends.reload} />
          ) : !t ? (
            <LoadingState />
          ) : (
            <>
              <View style={styles.trendTop}>
                <View>
                  <Text style={styles.bigNumber}>{t.totalVisits}</Text>
                  <Text style={styles.small}>Total Visits</Text>
                </View>
                <ChangeBadge
                  current={t.totalVisits}
                  previous={t.previousTotalVisits}
                  compare={COMPARE_LABEL[trendRange]}
                />
              </View>
              {t.totalVisits === 0 ? (
                <Text style={styles.empty}>No visits in this period</Text>
              ) : (
                <LineChart
                  points={t.points}
                  granularity={t.granularity}
                  height={90}
                />
              )}
            </>
          )}
        </TouchableOpacity>

        {/* ---------- today's schedule ---------- */}
        <View style={[styles.cardHead, { marginTop: 22 }]}>
          <Text style={styles.cardTitle}>Today's Schedule</Text>
          <TouchableOpacity
            onPress={() => router.navigate("/schedule")}
            hitSlop={8}
          >
            <Text style={styles.viewAll}>View all</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.listCard}>
          {today.error ? (
            <ErrorState onRetry={today.reload} />
          ) : !today.data ? (
            <LoadingState />
          ) : today.data.length === 0 ? (
            <Text style={styles.empty}>No appointments today</Text>
          ) : (
            today.data
              .slice(0, 3)
              .map((a, i, arr) => (
                <ScheduleRowCompact
                  key={a.id}
                  item={a}
                  last={i === arr.length - 1}
                  onPress={() =>
                    router.push({
                      pathname: "/patient",
                      params: { id: a.patientId },
                    })
                  }
                />
              ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function Legend({ color, label, count, pct }) {
  return (
    <View style={styles.legend}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendLabel}>{label}</Text>
      <Text style={styles.legendCount}>{count}</Text>
      <Text style={styles.legendPct}> ({pct}%)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.green },
  body: { flex: 1, backgroundColor: COLORS.bg, borderTopLeftRadius: 20, borderTopRightRadius: 20, marginTop: 4 },
  overview: { fontSize: 10, fontWeight: '700', color: COLORS.muted, letterSpacing: 0.8, marginTop: 20, marginBottom: 10 },
  row: { flexDirection: 'row' },
  card: {
    marginTop: 16,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  cardTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  summaryRow: { flexDirection: 'row', alignItems: 'center' },
  donutTotal: { fontSize: 22, fontWeight: '700', color: COLORS.text },
  donutCaption: { fontSize: 6, color: COLORS.muted, letterSpacing: 0.5, marginTop: 1 },
  legend: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  legendDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  legendLabel: { flex: 1, fontSize: 11, color: COLORS.text },
  legendCount: { fontSize: 11, fontWeight: '700', color: COLORS.text },
  legendPct: { fontSize: 10, color: COLORS.muted },
  viewDetails: { alignSelf: 'flex-end', marginTop: 12 },
  viewDetailsText: { fontSize: 11, fontWeight: '700', color: COLORS.green },
  trendTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 },
  bigNumber: { fontSize: 28, fontWeight: '700', color: COLORS.text },
  small: { fontSize: 10, color: COLORS.muted },
  empty: { fontSize: 11, color: COLORS.muted, textAlign: 'center', paddingVertical: 24 },
  viewAll: { fontSize: 11, fontWeight: '700', color: COLORS.green },
  listCard: {
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
  },
});
