import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Modal, TouchableOpacity, StyleSheet } from 'react-native';
import PrimaryButton from './PrimaryButton';
import { COLORS } from '../constants/theme';

export default function NoteModal({ visible, initialValue = '', onSave, onClose }) {
  const [text, setText] = useState(initialValue);
  useEffect(() => {
    if (visible) setText(initialValue);
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.head}>
            <Text style={styles.title}>Add Note</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={{ color: COLORS.muted }}>Cancel</Text>
            </TouchableOpacity>
          </View>
          <TextInput
            style={styles.input}
            multiline
            value={text}
            onChangeText={setText}
            placeholder="Write your note..."
            placeholderTextColor={COLORS.placeholder}
          />
          <PrimaryButton title="Save Note" onPress={() => onSave(text)} disabled={!text.trim()} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: COLORS.white, padding: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  head: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  input: {
    minHeight: 110,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    textAlignVertical: 'top',
    marginBottom: 16,
    color: COLORS.text,
  },
});
