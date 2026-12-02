import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import OptionSheet from './OptionSheet';
import { searchPatients } from '../services/patientsService';
import { formatNationalPhone } from '../utils/phone';
import { COLORS } from '../constants/theme';

const GENDERS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
];

// One cell of the card. Defined at module level on purpose: a component created inside another
// component's render is a NEW component every render, which would remount the TextInputs.
function Cell({ icon, label, children, style }) {
  return (
    <View style={[styles.cell, style]}>
      <Ionicons name={icon} size={15} color={COLORS.muted} />
      <View style={{ flex: 1, marginLeft: 8 }}>
        <Text style={styles.label}>{label}</Text>
        {children}
      </View>
    </View>
  );
}

// "Patient Information": Name (with autocomplete), Age, Phone, Gender and Email.
//   patient   { id, name, age, phone, gender, email }   (age/phone are the typed text)
//   errors    { name?, age?, phone?, gender?, email? }
//   onChange(patch)          merges a change into the form
//   onPickExisting(patient)  an existing patient was chosen from the suggestions
export default function PatientInfoForm({ patient, errors, onChange, onPickExisting }) {
  const [suggestions, setSuggestions] = useState([]);
  const [genderOpen, setGenderOpen] = useState(false);

  // Debounced search while typing a NAME for a patient that is not selected yet.
  // `alive` drops answers that arrive after the user kept typing.
  useEffect(() => {
    const q = patient.name.trim();
    if (patient.id || q.length < 2) {
      setSuggestions([]);
      return undefined;
    }
    let alive = true;
    const t = setTimeout(async () => {
      try {
        const rows = await searchPatients(q);
        if (alive) setSuggestions(rows);
      } catch (e) {
        if (alive) setSuggestions([]);
      }
    }, 300);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [patient.name, patient.id]);

  const err = errors.name || errors.age || errors.phone || errors.gender || errors.email;

  return (
    <View>
      <View style={[styles.card, !!err && { borderColor: COLORS.error }]}>
        <View style={styles.row}>
          <Cell icon="person-outline" label="Patient Name" style={{ flex: 1.3 }}>
            <TextInput
              value={patient.name}
              onChangeText={(t) => onChange({ name: t, id: null })} // typing again = not an existing patient
              placeholder="Enter name"
              placeholderTextColor={COLORS.placeholder}
              style={styles.input}
            />
          </Cell>
          <Cell icon="calendar-outline" label="Age" style={{ flex: 1, borderLeftWidth: 1, borderLeftColor: COLORS.cardBorder }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TextInput
                value={patient.age}
                onChangeText={(t) => onChange({ age: t.replace(/\D/g, '') })}
                placeholder="Age"
                placeholderTextColor={COLORS.placeholder}
                keyboardType="number-pad"
                maxLength={3}
                style={[styles.input, { flex: 0, minWidth: 28 }]}
              />
              {!!patient.age && <Text style={styles.input}> Years</Text>}
            </View>
          </Cell>
        </View>

        <View style={[styles.row, styles.rowLine]}>
          <Cell icon="call-outline" label="Phone" style={{ flex: 1.3 }}>
            <TextInput
              value={patient.phone}
              onChangeText={(t) => onChange({ phone: t })}
              placeholder="01XXXXXXXXX"
              placeholderTextColor={COLORS.placeholder}
              keyboardType="phone-pad"
              style={styles.input}
            />
          </Cell>
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={0.8}
            onPress={() => setGenderOpen(true)}
          >
            <Cell icon="male-female-outline" label="Gender" style={{ borderLeftWidth: 1, borderLeftColor: COLORS.cardBorder }}>
              <Text style={[styles.input, !patient.gender && { color: COLORS.placeholder }]}>
                {GENDERS.find((g) => g.value === patient.gender)?.label || 'Gender'}
              </Text>
            </Cell>
          </TouchableOpacity>
        </View>

        <View style={[styles.row, styles.rowLine]}>
          <Cell icon="mail-outline" label="Email (optional)" style={{ flex: 1 }}>
            <TextInput
              value={patient.email}
              onChangeText={(t) => onChange({ email: t })}
              placeholder="name@example.com"
              placeholderTextColor={COLORS.placeholder}
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />
          </Cell>
        </View>
      </View>
      {!!err && <Text style={styles.error}>{err}</Text>}

      {/* existing-patient suggestions */}
      {suggestions.length > 0 && (
        <View style={styles.suggestions}>
          {suggestions.map((p) => (
            <TouchableOpacity
              key={p.id}
              style={styles.suggestion}
              activeOpacity={0.8}
              onPress={() => {
                setSuggestions([]);
                onPickExisting(p);
              }}
            >
              <Text style={styles.sName}>{p.name}</Text>
              <Text style={styles.sMeta}>{formatNationalPhone(p.phone)}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <OptionSheet
        visible={genderOpen}
        title="Gender"
        options={GENDERS}
        selected={patient.gender}
        onSelect={(v) => {
          onChange({ gender: v });
          setGenderOpen(false);
        }}
        onClose={() => setGenderOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 10, borderWidth: 1, borderColor: COLORS.cardBorder, backgroundColor: COLORS.white },
  row: { flexDirection: 'row' },
  rowLine: { borderTopWidth: 1, borderTopColor: COLORS.cardBorder },
  cell: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, minHeight: 50 },
  label: { fontSize: 9, color: COLORS.muted },
  input: { fontSize: 12, color: COLORS.text, marginTop: 2, padding: 0 },
  error: { fontSize: 10, color: COLORS.error, marginTop: 4, marginLeft: 4 },
  suggestions: {
    marginTop: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
  },
  suggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  sName: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  sMeta: { fontSize: 10, color: COLORS.muted },
});
