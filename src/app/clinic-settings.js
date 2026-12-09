import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Switch, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import GreenHeader from '../components/GreenHeader';
import TimeStepper from '../components/TimeStepper';
import PrimaryButton from '../components/PrimaryButton';
import OutlineButton from '../components/OutlineButton';
import { LoadingState, ErrorState } from '../components/StateViews';
import { useAsync } from '../hooks/useAsync';
import { getClinicSettings, updateClinicSettings } from '../services/settingsService';
import { WEEK_ORDER, DAY_NAMES, SLOT_OPTIONS, validateSettings } from '../utils/clinicSettings';
import { COLORS } from '../constants/theme';

// Clinic Settings: the rules the Calendar and the booking slots are built from -
// working days, opening hours, breaks (e.g. lunch) and how long one appointment is.
export default function ClinicSettings() {
  const router = useRouter();
  const { data, loading, error, reload } = useAsync(getClinicSettings, []);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({ breaks: {} });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  const dirty = !!form && JSON.stringify(form) !== JSON.stringify(data);
  const patch = (p) => {
    setForm((f) => ({ ...f, ...p }));
    setErrors({ breaks: {} }); // errors are re-checked on the next Save
  };

  const toggleDay = (d) =>
    patch({ workingDays: form.workingDays.includes(d) ? form.workingDays.filter((x) => x !== d) : [...form.workingDays, d].sort() });
  const setBreak = (i, p) => patch({ breaks: form.breaks.map((b, k) => (k === i ? { ...b, ...p } : b)) });

  const save = async () => {
    const e = validateSettings(form);
    setErrors({ breaks: {}, ...e });
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      await updateClinicSettings(form);
      await reload();
      Alert.alert('Saved', 'The calendar and available time slots now follow these settings.');
    } catch (err) {
      // the backend refuses changes that would leave upcoming visits outside the new days / hours
      Alert.alert(err?.code === 'CONFLICT' ? 'Cannot apply these settings' : 'Could not save', err?.message || 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      <GreenHeader title="Clinic Settings" onBack={() => router.back()} />
      <View style={styles.body}>
        {loading && !form ? (
          <LoadingState />
        ) : error && !form ? (
          <ErrorState onRetry={reload} />
        ) : (
          <>
            <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              {/* ---- working days ---- */}
              <Text style={styles.section}>Working days</Text>
              <View style={styles.card}>
                {WEEK_ORDER.map((d, i) => (
                  <View key={d} style={[styles.dayRow, i > 0 && styles.line]}>
                    <Text style={styles.dayName}>{DAY_NAMES[d]}</Text>
                    <Switch
                      value={form.workingDays.includes(d)}
                      onValueChange={() => toggleDay(d)}
                      trackColor={{ true: COLORS.green, false: '#D5DAD6' }}
                      thumbColor={COLORS.white}
                    />
                  </View>
                ))}
              </View>
              {!!errors.days && <Text style={styles.error}>{errors.days}</Text>}

              {/* ---- hours ---- */}
              <Text style={styles.section}>Working hours</Text>
              <View style={styles.card}>
                <TimeStepper label="Opens" value={form.hours.start} onChange={(v) => patch({ hours: { ...form.hours, start: v } })} />
                <TimeStepper label="Closes" value={form.hours.end} onChange={(v) => patch({ hours: { ...form.hours, end: v } })} />
              </View>
              {!!errors.hours && <Text style={styles.error}>{errors.hours}</Text>}

              {/* ---- breaks ---- */}
              <Text style={styles.section}>Breaks</Text>
              {form.breaks.map((b, i) => (
                <View key={b.id || `new-${i}`} style={[styles.card, { marginBottom: 10 }]}>
                  <View style={styles.breakHead}>
                    <TextInput
                      value={b.label}
                      onChangeText={(t) => setBreak(i, { label: t })}
                      placeholder="Break name"
                      placeholderTextColor={COLORS.placeholder}
                      style={styles.breakName}
                    />
                    <TouchableOpacity hitSlop={10} onPress={() => patch({ breaks: form.breaks.filter((_, k) => k !== i) })}>
                      <Ionicons name="trash-outline" size={18} color={COLORS.error} />
                    </TouchableOpacity>
                  </View>
                  <TimeStepper label="From" value={b.start} onChange={(v) => setBreak(i, { start: v })} />
                  <TimeStepper label="To" value={b.end} onChange={(v) => setBreak(i, { end: v })} />
                  {!!errors.breaks[i] && <Text style={styles.error}>{errors.breaks[i]}</Text>}
                </View>
              ))}
              <OutlineButton
                title="+ Add break"
                onPress={() => patch({ breaks: [...form.breaks, { id: null, label: 'Break', start: '12:00', end: '12:30' }] })}
              />

              {/* ---- appointment length ---- */}
              <Text style={styles.section}>Appointment length</Text>
              <View style={{ flexDirection: 'row' }}>
                {SLOT_OPTIONS.map((m) => {
                  const on = form.slotMinutes === m;
                  return (
                    <TouchableOpacity key={m} style={[styles.chip, on && styles.chipOn]} activeOpacity={0.8} onPress={() => patch({ slotMinutes: m })}>
                      <Text style={[styles.chipText, on && { color: COLORS.white }]}>{m} min</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <View style={{ height: 24 }} />
            </ScrollView>

            <SafeAreaView edges={['bottom']} style={styles.footer}>
              <PrimaryButton title={saving ? 'Saving...' : 'Save Settings'} disabled={!dirty || saving} onPress={save} />
            </SafeAreaView>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.green },
  body: { flex: 1, backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, marginTop: 4, overflow: 'hidden' },
  section: { fontSize: 12, fontWeight: '700', color: COLORS.text, marginTop: 20, marginBottom: 8 },
  card: { borderRadius: 12, borderWidth: 1, borderColor: COLORS.cardBorder, paddingHorizontal: 14, paddingVertical: 6, backgroundColor: COLORS.white },
  dayRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 },
  line: { borderTopWidth: 1, borderTopColor: COLORS.cardBorder },
  dayName: { fontSize: 12, color: COLORS.text },
  breakHead: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  breakName: { flex: 1, fontSize: 12, fontWeight: '700', color: COLORS.text, padding: 0 },
  error: { fontSize: 10, color: COLORS.error, marginTop: 6, marginLeft: 2 },
  chip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20, borderWidth: 1, borderColor: COLORS.cardBorder, marginRight: 8 },
  chipOn: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  chipText: { fontSize: 11, color: COLORS.text },
  footer: { paddingHorizontal: 16, paddingBottom: 8, paddingTop: 8, backgroundColor: COLORS.white },
});
