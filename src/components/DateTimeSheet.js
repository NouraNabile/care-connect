import React, { useState } from 'react';
import { View, Text, Modal, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PrimaryButton from './PrimaryButton';
import OutlineButton from './OutlineButton';
import WeekStrip from './WeekStrip';
import { LoadingState, ErrorState } from './StateViews';
import { useAsync } from '../hooks/useAsync';
import { getAvailability } from '../services/availabilityService';
import { COLORS } from '../constants/theme';
import { startOfDay, toYMD, formatISOTime } from '../utils/date';

// Pick a day (week strip) and one of its FREE time slots, then Confirm.
// Used by Patient File (booking) and by the Calendar (rescheduling).
//   value     ISO datetime already chosen (or null)
//   onConfirm (isoStart) => void       onClose () => void
// Mount it only while it is open ({open && <DateTimeSheet/>}) so it fetches fresh slots each time.
export default function DateTimeSheet({ value, onConfirm, onClose }) {
  const today = startOfDay(new Date());
  const [day, setDay] = useState(value ? startOfDay(new Date(value)) : today);
  const [slot, setSlot] = useState(value || null); // ISO start of the chosen slot

  const ymd = toYMD(day);
  const { data, loading, error, reload } = useAsync(() => getAvailability(ymd), [ymd]);
  const free = (data?.slots || []).filter((s) => s.status === 'free');

  const pickDay = (d) => {
    setDay(d);
    setSlot(null); // a slot belongs to one day
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Select Date</Text>

          <WeekStrip day={day} onSelect={pickDay} disablePast />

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
                    <TouchableOpacity key={s.start} style={[styles.slot, on && styles.slotOn]} activeOpacity={0.85} onPress={() => setSlot(s.start)}>
                      <View style={[styles.radio, on && styles.radioOn]}>{on && <Ionicons name="checkmark" size={11} color={COLORS.white} />}</View>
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
            <PrimaryButton title="Confirm" disabled={!slot} onPress={() => onConfirm(slot)} style={{ flex: 1, marginLeft: 10 }} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18, paddingBottom: 26 },
  title: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 14 },
  slotsTitle: { fontSize: 12, fontWeight: '700', color: COLORS.text, marginTop: 18, marginBottom: 8 },
  slotsBox: { height: 210 },
  empty: { fontSize: 11, color: COLORS.muted, textAlign: 'center', marginTop: 40 },
  slot: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: COLORS.cardBorder, marginBottom: 8 },
  slotOn: { borderColor: COLORS.green, backgroundColor: COLORS.greenLight },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: COLORS.placeholder, alignItems: 'center', justifyContent: 'center' },
  radioOn: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  slotText: { flex: 1, fontSize: 12, color: COLORS.text, marginLeft: 10 },
  freeBadge: { backgroundColor: COLORS.completedLight, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  freeText: { fontSize: 9, fontWeight: '700', color: COLORS.completed },
  buttons: { flexDirection: 'row', marginTop: 14 },
});
