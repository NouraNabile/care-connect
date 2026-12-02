import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import FormField from './FormField';
import DatePickerModal from './DatePickerModal';
import { COLORS } from '../constants/theme';
import { formatISODate, startOfDay, toYMD } from '../utils/date';

// The EDITABLE History of the Patient File (the read-only version is HistoryTab / HistoryItem).
// Every field has a red * in the design, so every field is required on the final save.
//   history  form.history        errors  { field: message }        onChange(patch)
export default function HistoryForm({ history, errors, onChange }) {
  const [picker, setPicker] = useState(null); // 'startVisitDate' | 'nextVisitDate' | null
  const today = startOfDay(new Date());
  const longAgo = new Date(today.getFullYear() - 10, 0, 1); // start dates may be in the past

  const text = (key, icon, label, placeholder) => (
    <FormField
      icon={icon}
      label={label}
      required
      value={history[key]}
      placeholder={placeholder}
      onChangeText={(t) => onChange({ [key]: t })}
      error={errors[key]}
    />
  );

  const date = (key, icon, label) => (
    <FormField
      icon={icon}
      label={label}
      required
      value={history[key] ? formatISODate(history[key]) : ''}
      placeholder="Choose date"
      onPress={() => setPicker(key)}
      error={errors[key]}
    />
  );

  return (
    <View>
      <View style={styles.titleRow}>
        <Ionicons name="document-text-outline" size={15} color={COLORS.text} />
        <Text style={styles.title}>History</Text>
      </View>

      {date('startVisitDate', 'calendar-outline', 'Start Visit Date')}
      {text('medication', 'document-text-outline', 'medication', 'Enter medication')}
      {text('chronicDiseases', 'medkit-outline', 'Ch.D', 'Enter Ch.D')}
      {text('sensitivity', 'sunny-outline', 'Sensitivity', 'Enter sensitivity')}
      {text('diagnosis', 'clipboard-outline', 'Diagnosis', 'Enter diagnosis')}
      {date('nextVisitDate', 'calendar-number-outline', 'Next Visit Date')}
      {text('treatment', 'reader-outline', 'TTT', 'Enter TTT (Treatment)')}

      <DatePickerModal
        visible={!!picker}
        title={picker === 'nextVisitDate' ? 'Next Visit Date' : 'Start Visit Date'}
        value={picker && history[picker] ? new Date(`${history[picker]}T00:00:00`) : null}
        minDate={picker === 'nextVisitDate' ? today : longAgo}
        onSelect={(d) => {
          onChange({ [picker]: toYMD(d) });
          setPicker(null);
        }}
        onClose={() => setPicker(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginLeft: 8 },
});
