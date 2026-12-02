import React, { useEffect } from 'react';
import { View, Text, Modal, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

// Centered success card that closes BY ITSELF after `autoCloseMs` (decision: a few seconds).
// `onDone` is called when the time is up - the screen decides where to go next.
export default function SuccessPopup({ visible, message, autoCloseMs = 2500, onDone }) {
  useEffect(() => {
    if (!visible) return undefined;
    const t = setTimeout(onDone, autoCloseMs);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDone}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.ring}>
            <View style={styles.check}>
              <Ionicons name="checkmark" size={24} color={COLORS.white} />
            </View>
          </View>
          <Text style={styles.text}>{message}</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center', padding: 32 },
  card: { backgroundColor: COLORS.white, borderRadius: 18, paddingVertical: 24, paddingHorizontal: 28, alignItems: 'center' },
  ring: { width: 64, height: 64, borderRadius: 32, backgroundColor: COLORS.greenLight, alignItems: 'center', justifyContent: 'center' },
  check: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: 13, fontWeight: '700', color: COLORS.green, marginTop: 14, textAlign: 'center', lineHeight: 19 },
});
