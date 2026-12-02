import React, { useState, useEffect } from 'react';
import {
  View, Text, Modal, TextInput, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PrimaryButton from './PrimaryButton';
import Countdown from './Countdown';
import { COLORS } from '../constants/theme';
import { CHANNELS } from '../utils/links';

const EXPIRY_MS = 48 * 60 * 60 * 1000; // shown as a fixed "48 : 00 : 00" preview

// "Send Investigation Link": pick a channel, add an optional note, send.
//   patient  { name, phone, email }  - a channel is disabled when its contact is missing
//   sending  true while the request is in flight (button shows "Sending...")
//   onSend   ({ channel, note }) => void
export default function SendLinkModal({ visible, patient, sending, onClose, onSend }) {
  const [channel, setChannel] = useState(null);
  const [note, setNote] = useState('');

  // Every time the modal opens it starts clean.
  useEffect(() => {
    if (visible) {
      setChannel(null);
      setNote('');
    }
  }, [visible]);

  const available = (key) => {
    const needs = CHANNELS[key].needs;
    return !needs || !!patient?.[needs];
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <View style={styles.titleRow}>
              <Text style={styles.title}>Send Investigation Link</Text>
              <TouchableOpacity onPress={onClose} hitSlop={10} style={styles.close}>
                <Ionicons name="close" size={20} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={{ alignItems: 'center' }}>
                <View style={styles.iconCircle}>
                  <Ionicons name="link-outline" size={28} color={COLORS.green} />
                </View>
                {/* neutral wording on purpose (no "his"/"her") */}
                <Text style={styles.desc}>
                  Send a secure link to <Text style={styles.name}>{patient?.name}</Text>
                  {'\n'}to upload their investigation (Rays or Labs).
                </Text>
              </View>

              <View style={styles.expireBox}>
                <Text style={styles.expireLabel}>Link will expire in</Text>
                <Countdown staticMs={EXPIRY_MS} />
              </View>

              <Text style={styles.sectionLabel}>Send link via</Text>
              <View style={styles.channels}>
                {Object.entries(CHANNELS).map(([key, ch]) => {
                  const on = channel === key;
                  const ok = available(key);
                  return (
                    <TouchableOpacity
                      key={key}
                      disabled={!ok}
                      activeOpacity={0.8}
                      onPress={() => setChannel(key)}
                      style={[styles.channel, on && styles.channelOn, !ok && { opacity: 0.4 }]}
                    >
                      <Ionicons name={ch.icon} size={20} color={on ? COLORS.green : ch.color} />
                      <Text style={[styles.channelText, on && { color: COLORS.green, fontWeight: '700' }]}>
                        {ch.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.sectionLabel}>Note (Optional)</Text>
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder="Add a note for the patient..."
                placeholderTextColor={COLORS.placeholder}
                multiline
                style={styles.note}
              />

              <PrimaryButton
                title={sending ? 'Sending...' : 'Send Link'}
                disabled={!channel || sending}
                onPress={() => onSend({ channel, note: note.trim() })}
                style={{ marginTop: 16 }}
              />
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '92%',
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    paddingBottom: 26,
  },
  titleRow: { alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  title: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  close: { position: 'absolute', right: 0 },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  desc: { fontSize: 11, color: COLORS.text, textAlign: 'center', marginTop: 12, lineHeight: 17 },
  name: { color: COLORS.green, fontWeight: '700' },
  expireBox: {
    marginTop: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    alignItems: 'center',
  },
  expireLabel: { fontSize: 10, color: COLORS.muted, marginBottom: 10 },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: COLORS.text, marginTop: 18, marginBottom: 8 },
  channels: { flexDirection: 'row', gap: 8 },
  channel: {
    flex: 1,
    height: 62,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  channelOn: { borderColor: COLORS.green, backgroundColor: COLORS.greenLight },
  channelText: { fontSize: 9, color: COLORS.text, marginTop: 5 },
  note: {
    minHeight: 64,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: 10,
    fontSize: 11,
    color: COLORS.text,
    textAlignVertical: 'top',
  },
});
