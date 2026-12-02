import React from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

// Bottom menu opened by the ⋮ on a file row. `file` null => hidden.
export default function FileActionsSheet({ file, onClose, onView, onDownload }) {
  const Item = ({ icon, label, onPress }) => (
    <TouchableOpacity style={styles.item} onPress={onPress} activeOpacity={0.8}>
      <Ionicons name={icon} size={18} color={COLORS.text} />
      <Text style={styles.itemText}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <Modal visible={!!file} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose}>
        <View style={styles.sheet}>
          <Text style={styles.title} numberOfLines={1}>
            {file?.name}
          </Text>
          <Item icon="eye-outline" label="View" onPress={() => onView(file)} />
          <Item icon="download-outline" label="Download" onPress={() => onDownload(file)} />
          <TouchableOpacity style={styles.cancel} onPress={onClose} activeOpacity={0.8}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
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
  title: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  itemText: { fontSize: 13, color: COLORS.text, marginLeft: 12 },
  cancel: {
    marginTop: 6,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: { fontSize: 13, fontWeight: '700', color: COLORS.text },
});
