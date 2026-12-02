import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { MONTHS, startOfDay } from '../utils/date';

const WEEK = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

// Days before minDate and Fridays are shown as "Busy" (not selectable).
// Replace isBusy with your own availability data from the API.
const isBusy = (d) => d.getDay() === 5;

// disableBusy=false lets every day be picked (history dates); showLegend=false hides Busy/Free.
export default function Calendar({ selected, onSelect, minDate, disableBusy = true, showLegend = true }) {
  const min = startOfDay(minDate);
  const start = selected || min;
  const [view, setView] = useState({ y: start.getFullYear(), m: start.getMonth() });

  const first = new Date(view.y, view.m, 1);
  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
  const cells = [
    ...Array(first.getDay()).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(view.y, view.m, i + 1)),
  ];

  const atMinMonth = view.y === min.getFullYear() && view.m === min.getMonth();
  const move = (delta) => {
    const d = new Date(view.y, view.m + delta, 1);
    setView({ y: d.getFullYear(), m: d.getMonth() });
  };

  return (
    <View>
      <View style={styles.head}>
        <TouchableOpacity onPress={() => move(-1)} disabled={atMinMonth} hitSlop={10}>
          <Ionicons name="chevron-back" size={18} color={atMinMonth ? '#C9CDCB' : COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.month}>
          {MONTHS[view.m]} {view.y}
        </Text>
        <TouchableOpacity onPress={() => move(1)} hitSlop={10}>
          <Ionicons name="chevron-forward" size={18} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.row}>
        {WEEK.map((w) => (
          <Text key={w} style={styles.week}>
            {w}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((d, i) => {
          if (!d) return <View key={'b' + i} style={styles.cell} />;
          const disabled = d < min || (disableBusy && isBusy(d));
          const on = selected && d.getTime() === startOfDay(selected).getTime();
          return (
            <TouchableOpacity
              key={i}
              style={styles.cell}
              disabled={disabled}
              onPress={() => onSelect(d)}
              activeOpacity={0.7}
            >
              <View style={[styles.day, on && styles.dayOn]}>
                <Text
                  style={[
                    styles.dayText,
                    disabled && { color: '#C9CDCB', fontWeight: '400' },
                    on && { color: COLORS.white },
                  ]}
                >
                  {d.getDate()}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {showLegend && (
      <View style={styles.legend}>
        <View style={[styles.legendDot, { backgroundColor: '#C9CDCB' }]} />
        <Text style={styles.legendText}>Busy</Text>
        <View style={[styles.legendDot, { backgroundColor: COLORS.green, marginLeft: 14 }]} />
        <Text style={styles.legendText}>Free</Text>
      </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  month: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  row: { flexDirection: 'row' },
  week: { width: '14.285%', textAlign: 'center', fontSize: 10, color: COLORS.muted, paddingBottom: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.285%', alignItems: 'center', paddingVertical: 4 },
  day: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  dayOn: { backgroundColor: COLORS.green },
  dayText: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  legend: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  legendDot: { width: 6, height: 6, borderRadius: 3, marginRight: 5 },
  legendText: { fontSize: 10, color: COLORS.muted },
});
