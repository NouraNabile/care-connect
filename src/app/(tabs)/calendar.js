import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import WeekStrip from '../../components/WeekStrip';
import MenuButton from '../../components/MenuButton';
import StatusBadge from '../../components/StatusBadge';
import DateTimeSheet from '../../components/DateTimeSheet';
import AppointmentActionsSheet from '../../components/AppointmentActionsSheet';
import ConfirmModal from '../../components/ConfirmModal';
import { LoadingState, ErrorState } from '../../components/StateViews';
import { useAsync } from '../../hooks/useAsync';
import { useRefreshOnFocus } from '../../hooks/useRefreshOnFocus';
import { getDay } from '../../services/calendarService';
import { rescheduleVisit, cancelVisit, markNoShow } from '../../services/visitsService';
import { buildTimeline, layoutTimeline, nowOffset, durationLabel, minuteLabel, minuteToIso } from '../../utils/timeline';
import { TYPE_STYLE, FREE_STYLE, BREAK_STYLE, STATUS_LABEL } from '../../utils/visitTypes';
import { startOfDay, toYMD, formatDate, fromYMD } from '../../utils/date';
import { COLORS } from '../../constants/theme';

const TIME_COL = 58; // width of the time labels on the left

// Tab 4 - Calendar: pick a day, see the whole working day as blocks.
//   Free (green)  -> tap to book it: opens Patient File with that time filled in
//   Appointment   -> tap for: Open Patient / Reschedule / No-show / Cancel
//   Break (gold)  -> the clinic's break (comes from the clinic settings)
export default function CalendarTab() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [day, setDay] = useState(() => (params.date ? fromYMD(String(params.date)) : startOfDay(new Date())));
  // a notification can send the doctor to a specific day (?date=YYYY-MM-DD) while this tab is already open
  useEffect(() => {
    if (params.date) setDay(fromYMD(String(params.date)));
  }, [params.date]);
  const ymd = toYMD(day);
  const { data, loading, error, reload } = useAsync(() => getDay(ymd), [ymd]);
  useRefreshOnFocus(reload); // e.g. after booking in Patient File

  const [selected, setSelected] = useState(null); // appointment whose menu is open
  const [rescheduling, setRescheduling] = useState(null);
  const [confirm, setConfirm] = useState(null); // { kind: 'cancel' | 'noshow', appt }
  const [busy, setBusy] = useState(false);

  // "now" moves once a minute so the red line follows the time
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);
  const isToday = ymd === toYMD(now);
  const isPastDay = day.getTime() < startOfDay(now).getTime();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const layout = useMemo(() => (data && !data.closed ? layoutTimeline(buildTimeline(data)) : null), [data]);
  const nowY = layout && isToday ? nowOffset(layout, nowMin) : null;

  // when a day with "now" loads, scroll so the current time is in view
  const scrollRef = useRef(null);
  useEffect(() => {
    if (nowY !== null) setTimeout(() => scrollRef.current?.scrollTo({ y: Math.max(nowY - 140, 0), animated: false }), 60);
  }, [layout]); // eslint-disable-line react-hooks/exhaustive-deps

  const freeMinutes = layout ? layout.items.filter((i) => i.kind === 'free').reduce((a, i) => a + i.minutes, 0) : 0;
  const apptCount = data ? data.appointments.length : 0;

  // runs a service call with the busy flag and one shared error alert, then refreshes the day
  const run = async (fn) => {
    setBusy(true);
    try {
      await fn();
      await reload();
    } catch (e) {
      Alert.alert('Could not complete', e?.message || 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const bookFree = (it) =>
    router.push({ pathname: '/patient-file', params: { startsAt: minuteToIso(ymd, it.startMin) } });

  const isPast = (it) => isPastDay || (isToday && it.endMin <= nowMin);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.white }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: COLORS.white }}>
        <View style={styles.header}>
          <MenuButton />
          <Text style={styles.title}>Calendar</Text>
        </View>
        <View style={{ paddingHorizontal: 16, paddingBottom: 10 }}>
          <WeekStrip day={day} onSelect={setDay} />
        </View>
      </SafeAreaView>

      {/* legend */}
      <View style={styles.legend}>
        <Dot color={FREE_STYLE.fg} label="Free" />
        {Object.entries(TYPE_STYLE).map(([name, s]) => (
          <Dot key={name} color={s.fg} label={name} />
        ))}
        <Dot color={BREAK_STYLE.fg} label="Break" />
      </View>

      <View style={styles.dayRow}>
        <Text style={styles.dayTitle}>{formatDate(day)}</Text>
        {!!data && !data.closed && (
          <Text style={styles.daySub}>
            {apptCount} appointment{apptCount === 1 ? '' : 's'} • {durationLabel(freeMinutes)} free
          </Text>
        )}
      </View>

      {loading && (!data || data.date !== ymd) ? (
        <LoadingState />
      ) : error && !data ? (
        <ErrorState onRetry={reload} />
      ) : data.closed ? (
        <View style={styles.closed}>
          <Ionicons name="moon-outline" size={30} color={COLORS.placeholder} />
          <Text style={styles.closedText}>The clinic is closed on this day</Text>
        </View>
      ) : (
        <ScrollView ref={scrollRef} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
          <View style={{ height: layout.totalHeight }}>
            {layout.items.map((it) => (
              <Block key={it.key} it={it} past={isPast(it)} onFree={bookFree} onAppointment={setSelected} />
            ))}

            {nowY !== null && (
              <View style={[styles.nowLine, { top: nowY }]} pointerEvents="none">
                <View style={styles.nowDot} />
                <View style={styles.nowBar} />
              </View>
            )}
          </View>
        </ScrollView>
      )}

      <AppointmentActionsSheet
        appointment={selected}
        onClose={() => setSelected(null)}
        onOpenPatient={(a) => {
          setSelected(null);
          router.push({ pathname: '/patient', params: { id: a.patientId } });
        }}
        onReschedule={(a) => {
          setSelected(null);
          setRescheduling(a);
        }}
        onNoShow={(a) => {
          setSelected(null);
          setConfirm({ kind: 'noshow', appt: a });
        }}
        onCancel={(a) => {
          setSelected(null);
          setConfirm({ kind: 'cancel', appt: a });
        }}
      />

      {rescheduling && (
        <DateTimeSheet
          value={rescheduling.start}
          onClose={() => setRescheduling(null)}
          onConfirm={(iso) => {
            const a = rescheduling;
            setRescheduling(null);
            run(() => rescheduleVisit(a.id, iso));
          }}
        />
      )}

      <ConfirmModal
        visible={!!confirm}
        title={confirm?.kind === 'cancel' ? 'Cancel this visit?' : 'Mark as no-show?'}
        message={
          confirm?.kind === 'cancel'
            ? `${confirm?.appt.name}'s visit will be cancelled and the time becomes free.`
            : `${confirm?.appt.name} did not come to this visit.`
        }
        confirmText={confirm?.kind === 'cancel' ? 'Cancel Visit' : 'Mark No-show'}
        cancelText="Keep"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const c = confirm;
          setConfirm(null);
          run(() => (c.kind === 'cancel' ? cancelVisit(c.appt.id) : markNoShow(c.appt.id)));
        }}
      />
    </View>
  );
}

// One block of the day, placed by the layout (top / height).
function Block({ it, past, onFree, onAppointment }) {
  const range = `${minuteLabel(it.startMin)} - ${minuteLabel(it.endMin)}`;
  let style = FREE_STYLE;
  let title = 'Free';
  let sub = `${range} • ${durationLabel(it.minutes)}`;
  let icon = null;
  let onPress = null;
  let status = null;

  if (it.kind === 'break') {
    style = BREAK_STYLE;
    title = it.label;
    icon = 'cafe-outline';
  } else if (it.kind === 'appointment') {
    const a = it.appointment;
    style = TYPE_STYLE[a.visitType] || FREE_STYLE;
    title = a.name;
    sub = `${a.visitType} • ${range}`;
    onPress = () => onAppointment(a);
    if (a.status !== 'scheduled') status = STATUS_LABEL[a.status];
  } else if (it.minutes >= 15 && !past) {
    icon = 'add-circle-outline'; // bookable
    onPress = () => onFree(it);
  }

  const dim = past && it.kind !== 'appointment';
  return (
    <View style={[styles.blockRow, { top: it.top, height: it.height }]}>
      <Text style={styles.time}>{minuteLabel(it.startMin)}</Text>
      <TouchableOpacity
        activeOpacity={0.85}
        disabled={!onPress}
        onPress={onPress}
        style={[styles.block, { backgroundColor: style.bg, borderLeftColor: style.fg }, dim && { opacity: 0.45 }]}
      >
        <View style={{ flex: 1 }}>
          <Text style={[styles.blockTitle, { color: style.fg }]} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.blockSub} numberOfLines={1}>
            {sub}
          </Text>
        </View>
        {!!status && <StatusBadge status={status} />}
        {!!icon && <Ionicons name={icon} size={20} color={style.fg} />}
      </TouchableOpacity>
    </View>
  );
}

function Dot({ color, label }) {
  return (
    <View style={styles.dotItem}>
      <View style={[styles.dotCircle, { backgroundColor: color }]} />
      <Text style={styles.dotLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  title: { marginLeft: 12, fontSize: 18, fontWeight: '700', color: COLORS.text },
  legend: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, paddingVertical: 8, backgroundColor: COLORS.bg },
  dotItem: { flexDirection: 'row', alignItems: 'center', marginRight: 14, marginVertical: 2 },
  dotCircle: { width: 8, height: 8, borderRadius: 4, marginRight: 5 },
  dotLabel: { fontSize: 9, color: COLORS.muted },
  dayRow: { paddingHorizontal: 16, paddingVertical: 12 },
  dayTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  daySub: { fontSize: 10, color: COLORS.muted, marginTop: 2 },
  closed: { alignItems: 'center', marginTop: 60 },
  closedText: { fontSize: 12, color: COLORS.muted, marginTop: 10 },
  blockRow: { position: 'absolute', left: 0, right: 0, flexDirection: 'row' },
  time: { width: TIME_COL, fontSize: 9, color: COLORS.muted, paddingTop: 4 },
  block: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, borderRadius: 10, borderLeftWidth: 3 },
  blockTitle: { fontSize: 12, fontWeight: '700' },
  blockSub: { fontSize: 9, color: COLORS.muted, marginTop: 2 },
  nowLine: { position: 'absolute', left: TIME_COL - 4, right: 0, flexDirection: 'row', alignItems: 'center', height: 8, marginTop: -4 },
  nowDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.error },
  nowBar: { flex: 1, height: 1.5, backgroundColor: COLORS.error },
});
