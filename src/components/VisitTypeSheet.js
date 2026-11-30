import React, { useState, useEffect } from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PrimaryButton from './PrimaryButton';
import { COLORS } from '../constants/theme';
import { VISIT_TYPES } from '../data/mock';

export default function VisitTypeSheet({ visible, value, onClose, onConfirm }) {
  const [selected, setSelected] = useState(value);
  useEffect(() => {
    if (visible) setSelected(value);
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity style={styles.sheet} activeOpacity={1}>
          <Text style={styles.title}>Select Visit Type</Text>
          {VISIT_TYPES.map((t) => {
            const on = t === selected;
            return (
              <TouchableOpacity key={t} style={styles.row} onPress={() => setSelected(t)}>
                <Ionicons name="eye-outline" size={16} color={COLORS.muted} />
                <Text style={styles.label}>{t}</Text>
                <View style={[styles.radio, on && styles.radioOn]}>
                  {on && <View style={styles.dot} />}
                </View>
              </TouchableOpacity>
            );
          })}
          <PrimaryButton
            title="Continue"
            style={{ marginTop: 16 }}
            disabled={!selected}
            onPress={() => onConfirm(selected)}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.white,
    padding: 20,
    paddingBottom: 30,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  title: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  label: { flex: 1, marginLeft: 10, fontSize: 13, color: COLORS.text },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: COLORS.green },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: COLORS.green },
});
