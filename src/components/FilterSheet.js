import React, { useEffect, useState } from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PrimaryButton from './PrimaryButton';
import OutlineButton from './OutlineButton';
import { COLORS } from '../constants/theme';

export const DEFAULT_FILTERS = { sort: 'lastVisitDesc', gender: 'all' };
const SORTS = [
  { value: 'lastVisitDesc', label: 'Last visit (newest first)' },
  { value: 'lastVisitAsc', label: 'Last visit (oldest first)' },
  { value: 'nameAsc', label: 'Name (A to Z)' },
];
const GENDERS = [
  { value: 'all', label: 'All' },
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
];

// Patient List filter. NOT in the Figma yet - a proposed design: sort order + gender.
//   value { sort, gender }     onApply(value)     onClose()
export default function FilterSheet({ visible, value, onApply, onClose }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => {
    if (visible) setDraft(value); // every time it opens it starts from the applied filters
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Filter & Sort</Text>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={20} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          <Text style={styles.section}>Sort by</Text>
          {SORTS.map((o) => {
            const on = draft.sort === o.value;
            return (
              <TouchableOpacity key={o.value} style={styles.option} activeOpacity={0.8} onPress={() => setDraft((d) => ({ ...d, sort: o.value }))}>
                <View style={[styles.radio, on && styles.radioOn]}>{on && <View style={styles.dot} />}</View>
                <Text style={styles.optionText}>{o.label}</Text>
              </TouchableOpacity>
            );
          })}

          <Text style={[styles.section, { marginTop: 16 }]}>Gender</Text>
          <View style={{ flexDirection: 'row' }}>
            {GENDERS.map((o) => {
              const on = draft.gender === o.value;
              return (
                <TouchableOpacity key={o.value} style={[styles.chip, on && styles.chipOn]} activeOpacity={0.8} onPress={() => setDraft((d) => ({ ...d, gender: o.value }))}>
                  <Text style={[styles.chipText, on && { color: COLORS.white }]}>{o.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.buttons}>
            <OutlineButton title="Reset" onPress={() => onApply(DEFAULT_FILTERS)} style={{ flex: 1 }} />
            <PrimaryButton title="Apply" onPress={() => onApply(draft)} style={{ flex: 1, marginLeft: 10 }} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 18, paddingBottom: 28 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  title: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  section: { fontSize: 11, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  option: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  optionText: { fontSize: 12, color: COLORS.text, marginLeft: 10 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: COLORS.placeholder, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: COLORS.green },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.green },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: COLORS.cardBorder, marginRight: 8 },
  chipOn: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  chipText: { fontSize: 11, color: COLORS.text },
  buttons: { flexDirection: 'row', marginTop: 22 },
});
