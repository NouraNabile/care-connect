import React from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

// Generic bottom list to pick one value (used for Gender).
//   options [{ value, label }]    visible, title, selected, onSelect(value), onClose
export default function OptionSheet({ visible, title, options, selected, onSelect, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose}>
        <View style={styles.sheet}>
          <Text style={styles.title}>{title}</Text>
          {options.map((o) => (
            <TouchableOpacity key={o.value} style={styles.item} activeOpacity={0.8} onPress={() => onSelect(o.value)}>
              <Text style={[styles.itemText, selected === o.value && { color: COLORS.green, fontWeight: '700' }]}>
                {o.label}
              </Text>
              {selected === o.value && <Ionicons name="checkmark" size={18} color={COLORS.green} />}
            </TouchableOpacity>
          ))}
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 18,
    paddingBottom: 28,
  },
  title: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: 6 },
  item: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 },
  itemText: { fontSize: 13, color: COLORS.text },
});
