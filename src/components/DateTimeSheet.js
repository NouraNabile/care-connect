import React, { useState } from 'react';
import { View, Text, Modal, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PrimaryButton from './PrimaryButton';
import OutlineButton from './OutlineButton';
import { LoadingState, ErrorState } from './StateViews';
import { useAsync } from '../hooks/useAsync';
import { getAvailability } from '../services/availabilityService';
import { COLORS } from '../constants/theme';
import { MONTHS, startOfDay, toYMD, formatISOTime } from '../utils/date';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const DAY = 24 * 60 * 60 * 1000;

// Monday of the week that contains `d` (the design's week strip starts on Monday).
const mondayOf = (d) => {
  const x = startOfDay(d);
  return new Date(x.getFullYear(), x.getMonth(), x.getDate() - ((x.getDay() + 6) % 7));
};
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

// Pick a day (week strip) and one of its FREE time slots, then Confirm.
// Shared by Patient File now and by the Calendar flow later (K9).
//   value     ISO datetime already chosen (or null)
//   onConfirm (isoStart) => void       onClose () => void
// Mount it only while it is open ({open && <DateTimeSheet/>}) so it fetches fresh slots each time.
export default function DateTimeSheet({ value, onConfirm, onClose }) {
  const today = startOfDay(new Date());
  const [day, setDay] = useState(value ? startOfDay(new Date(value)) : today);
  const [weekStart, setWeekStart] = useState(mondayOf(value ? new Date(value) : today));
  const [slot, setSlot] = useState(value || null); // ISO start of the chosen slot

  const ymd = toYMD(day);
  const { data, loading, error, reload } = useAsync(() => getAvailability(ymd), [ymd]);

  const week = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const canGoBack = weekStart.getTime() > mondayOf(today).getTime(); // never before this week
  const free = (data?.slots || []).filter((s) => s.status === 'free');

  const pickDay = (d) => {
    setDay(d);
    setSlot(null); // a slot belongs to one day
  };
  const moveWeek = (n) => setWeekStart((w) => addDays(w, n * 7));
  const goToday = () => {
    setWeekStart(mondayOf(today));
    pickDay(today);
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Select Date</Text>

          {/* month label + week arrows + Today */}
          <View style={styles.monthRow}>
            <TouchableOpacity onPress={() => moveWeek(-1)} disabled={!canGoBack} hitSlop={10}>
              <Ionicons name="chevron-back" size={18} color={canGoBack ? COLORS.text : '#C9CDCB'} />
            </TouchableOpacity>
            <Text style={styles.month}>
              {MONTHS[week[3].getMonth()]} {week[3].getFullYear()}
            </Text>
            <TouchableOpacity onPress={() => moveWeek(1)} hitSlop={10}>
              <Ionicons name="chevron-forward" size={18} color={COLORS.text} />
            </TouchableOpacity>
            <View style={{ flex: 1 }} />
            <TouchableOpacity onPress={goToday} hitSlop={8}>
              <Text style={styles.todayLink}>Today</Text>
            </TouchableOpacity>
          </View>

          {/* week strip */}
          <View style={styles.week}>
            {week.map((d, i) => {
              const past = d.getTime() < today.getTime();
              const on = d.getTime() === day.getTime();
              const isToday = d.getTime() === today.getTime();
              return (
                <TouchableOpacity
                  key={i}
                  style={styles.dayCol}
                  disabled={past}
                  activeOpacity={0.8}
                  onPress={() => pickDay(d)}
                >
                  <Text style={styles.weekday}>{WEEKDAYS[i]}</Text>
                  <View style={[styles.dayCircle, on && styles.dayOn, !on && isToday && styles.dayToday]}>
                    <Text style={[styles.dayNum, past && { color: '#C9CDCB' }, on && { color: COLORS.white }]}>
                      {d.getDate()}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.slotsTitle}>Available Time Slots</Text>

          <View style={styles.slotsBox}>
            {loading ? (
              <LoadingState />
            ) : error ? (
              <ErrorState message="Could not load time slots" onRetry={reload} />
            ) : data.closed ? (
              <Text style={styles.empty}>The clinic is closed on this day.</Text>
            ) : free.length === 0 ? (
              <Text style={styles.empty}>No available time slots on this day.</Text>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false}>
                {free.map((s) => {
                  const on = slot === s.start;
                  return (
                    <TouchableOpacity
                      key={s.start}
                      style={[styles.slot, on && styles.slotOn]}
                      activeOpacity={0.85}
                      onPress={() => setSlot(s.start)}
                    >
                      <View style={[styles.radio, on && styles.radioOn]}>
                        {on && <Ionicons name="checkmark" size={11} color={COLORS.white} />}
                      </View>
                      <Text style={styles.slotText}>
                        {formatISOTime(s.start)} - {formatISOTime(s.end)}
                      </Text>
                      <View style={styles.freeBadge}>
                        <Text style={styles.freeText}>Free</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
          </View>

          <View style={styles.buttons}>
            <OutlineButton title="Back" onPress={onClose} style={{ flex: 1 }} />
            <PrimaryButton
              title="Confirm"
              disabled={!slot}
              onPress={() => onConfirm(slot)}
              style={{ flex: 1, marginLeft: 10 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    paddingBottom: 26,
  },
  title: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 14 },
  monthRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  month: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginHorizontal: 10 },
  todayLink: { fontSize: 11, fontWeight: '700', color: COLORS.green },
  week: { flexDirection: 'row' },
  dayCol: { flex: 1, alignItems: 'center' },
  weekday: { fontSize: 9, color: COLORS.muted, marginBottom: 6 },
  dayCircle: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  dayOn: { backgroundColor: COLORS.green },
  dayToday: { borderWidth: 1, borderColor: COLORS.green },
  dayNum: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  slotsTitle: { fontSize: 12, fontWeight: '700', color: COLORS.text, marginTop: 18, marginBottom: 8 },
  slotsBox: { height: 210 },
  empty: { fontSize: 11, color: COLORS.muted, textAlign: 'center', marginTop: 40 },
  slot: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 8,
  },
  slotOn: { borderColor: COLORS.green, backgroundColor: COLORS.greenLight },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: COLORS.placeholder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  slotText: { flex: 1, fontSize: 12, color: COLORS.text, marginLeft: 10 },
  freeBadge: { backgroundColor: COLORS.completedLight, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  freeText: { fontSize: 9, fontWeight: '700', color: COLORS.completed },
  buttons: { flexDirection: 'row', marginTop: 14 },
});
