import React from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet } from 'react-native';
import Calendar from './Calendar';
import { COLORS } from '../constants/theme';

// Month calendar in a bottom sheet for plain DATE fields (Start Visit Date, Next Visit Date).
//   value Date|null   minDate Date   onSelect(Date)   onClose()
// Every day can be picked (no "busy" days - these are history dates, not bookings).
export default function DatePickerModal({ visible, title, value, minDate, onSelect, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose}>
        {/* the inner touchable stops taps on the calendar from closing the sheet */}
        <TouchableOpacity activeOpacity={1} style={styles.sheet}>
          <Text style={styles.title}>{title}</Text>
          <Calendar
            selected={value}
            minDate={minDate}
            disableBusy={false}
            showLegend={false}
            onSelect={(d) => onSelect(d)}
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
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 18,
    paddingBottom: 30,
  },
  title: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
});
