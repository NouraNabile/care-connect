import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { MONTHS, startOfDay } from '../utils/date';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

// Monday of the week that contains `d` (the design's week strip starts on Monday).
export const mondayOf = (d) => {
  const x = startOfDay(d);
  return new Date(x.getFullYear(), x.getMonth(), x.getDate() - ((x.getDay() + 6) % 7));
};
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

// "May 2026  ‹ ›   Today" + the 7 days of a week. Used by the Calendar tab and the Date sheet.
//   day          the selected Date
//   onSelect(d)  a day was tapped (or Today)
//   disablePast  true for booking (past days greyed out and the strip cannot go before this week);
//                false for the Calendar, where the doctor may look at past days
// The arrows only move the strip; the selected day changes when a day is tapped.
export default function WeekStrip({ day, onSelect, disablePast = false }) {
  const today = startOfDay(new Date());
  const [weekStart, setWeekStart] = useState(mondayOf(day));

  // when the selected day is changed from outside (e.g. "Today"), follow it
  useEffect(() => {
    setWeekStart(mondayOf(day));
  }, [day.getTime()]); // eslint-disable-line react-hooks/exhaustive-deps

  const week = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const canGoBack = !disablePast || weekStart.getTime() > mondayOf(today).getTime();
  const move = (n) => setWeekStart((w) => addDays(w, n * 7));

  return (
    <View>
      <View style={styles.monthRow}>
        <TouchableOpacity onPress={() => move(-1)} disabled={!canGoBack} hitSlop={10}>
          <Ionicons name="chevron-back" size={18} color={canGoBack ? COLORS.text : '#C9CDCB'} />
        </TouchableOpacity>
        <Text style={styles.month}>
          {MONTHS[week[3].getMonth()]} {week[3].getFullYear()}
        </Text>
        <TouchableOpacity onPress={() => move(1)} hitSlop={10}>
          <Ionicons name="chevron-forward" size={18} color={COLORS.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }} />
        <TouchableOpacity onPress={() => onSelect(today)} hitSlop={8}>
          <Text style={styles.todayLink}>Today</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.week}>
        {week.map((d, i) => {
          const past = disablePast && d.getTime() < today.getTime();
          const on = d.getTime() === startOfDay(day).getTime();
          const isToday = d.getTime() === today.getTime();
          return (
            <TouchableOpacity key={i} style={styles.dayCol} disabled={past} activeOpacity={0.8} onPress={() => onSelect(d)}>
              <Text style={styles.weekday}>{WEEKDAYS[i]}</Text>
              <View style={[styles.dayCircle, on && styles.dayOn, !on && isToday && styles.dayToday]}>
                <Text style={[styles.dayNum, past && { color: '#C9CDCB' }, on && { color: COLORS.white }]}>{d.getDate()}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
});
