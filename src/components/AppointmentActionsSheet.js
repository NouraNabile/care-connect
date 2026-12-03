import React from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { formatISOTime } from '../utils/date';

// Menu opened by tapping an appointment on the Calendar. NOT in the Figma - a proposed design.
// Reschedule / No-show / Cancel only make sense for a visit that has not started yet ('scheduled').
export default function AppointmentActionsSheet({ appointment, onClose, onOpenPatient, onReschedule, onNoShow, onCancel }) {
  if (!appointment) return null;
  const editable = appointment.status === 'scheduled';

  const Item = ({ icon, label, onPress, danger }) => (
    <TouchableOpacity style={styles.item} activeOpacity={0.8} onPress={onPress}>
      <Ionicons name={icon} size={18} color={danger ? COLORS.error : COLORS.text} />
      <Text style={[styles.itemText, danger && { color: COLORS.error }]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose}>
        <View style={styles.sheet}>
          <Text style={styles.title}>{appointment.name}</Text>
          <Text style={styles.sub}>
            {appointment.visitType} • {formatISOTime(appointment.start)} - {formatISOTime(appointment.end)}
          </Text>
          <Item icon="person-outline" label="Open Patient" onPress={() => onOpenPatient(appointment)} />
          {editable && <Item icon="calendar-outline" label="Reschedule" onPress={() => onReschedule(appointment)} />}
          {editable && <Item icon="eye-off-outline" label="Mark as No-show" onPress={() => onNoShow(appointment)} />}
          {editable && <Item icon="close-circle-outline" label="Cancel Visit" danger onPress={() => onCancel(appointment)} />}
          <TouchableOpacity style={styles.close} activeOpacity={0.8} onPress={onClose}>
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 18, paddingBottom: 28 },
  title: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  sub: { fontSize: 10, color: COLORS.muted, marginTop: 3, marginBottom: 8 },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  itemText: { fontSize: 13, color: COLORS.text, marginLeft: 12 },
  close: { marginTop: 6, height: 44, borderRadius: 10, borderWidth: 1, borderColor: COLORS.cardBorder, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 13, fontWeight: '700', color: COLORS.text },
});
