import React from 'react';
import { View, Text, Modal, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PrimaryButton from './PrimaryButton';
import Countdown from './Countdown';
import { COLORS } from '../constants/theme';

const CHANNELS = {
  whatsapp: { label: 'WhatsApp', icon: 'logo-whatsapp', color: '#25D366' },
  sms: { label: 'SMS', icon: 'chatbubble-outline', color: COLORS.muted },
};

// '0100 123 4567' -> '+20 100 123 4567'
const intl = (phone = '') => '+20 ' + phone.replace(/^0/, '');

// Bottom sheet "Link Sent Successfully!". `link` is exactly what the service returned.
export default function LinkSentModal({ visible, link, patientName, onViewLinks }) {
  if (!link) return null;
  const ch = CHANNELS[link.channel] || CHANNELS.sms;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onViewLinks}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          {/* double ring check, same as the other success screens */}
          <View style={styles.checkOuter}>
            <View style={styles.checkInner}>
              <Ionicons name="checkmark" size={26} color={COLORS.white} />
            </View>
          </View>

          <Text style={styles.title}>Link Sent Successfully!</Text>
          <Text style={styles.sub}>
            The investigation link has been sent to{'\n'}
            <Text style={styles.name}>{patientName}.</Text>
          </Text>

          <View style={styles.expireBox}>
            <Text style={styles.expireLabel}>Link expires in</Text>
            <Countdown expiresAt={link.expiresAt} />
          </View>

          <View style={styles.sentRow}>
            <Ionicons name={ch.icon} size={20} color={ch.color} />
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.sentLabel}>Sent via</Text>
              <Text style={styles.sentValue}>{ch.label}</Text>
              <Text style={styles.sentPhone}>{intl(link.phone)}</Text>
            </View>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              The patient can upload Rays or Labs using this link before it expires.
            </Text>
          </View>

          <PrimaryButton title="View Sent Links" style={{ alignSelf: 'stretch' }} onPress={onViewLinks} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 28,
    alignItems: 'center',
  },
  checkOuter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  checkInner: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.green, marginTop: 14 },
  sub: { fontSize: 11, color: COLORS.text, marginTop: 8, textAlign: 'center', lineHeight: 16 },
  name: { color: COLORS.green },
  expireBox: {
    alignSelf: 'stretch',
    marginTop: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    alignItems: 'center',
  },
  expireLabel: { fontSize: 10, color: COLORS.muted, marginBottom: 10 },
  sentRow: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', marginTop: 16 },
  sentLabel: { fontSize: 9, color: COLORS.muted },
  sentValue: { fontSize: 12, fontWeight: '700', color: COLORS.text, marginTop: 1 },
  sentPhone: { fontSize: 10, color: COLORS.muted, marginTop: 1 },
  infoBox: {
    alignSelf: 'stretch',
    marginTop: 14,
    marginBottom: 16,
    padding: 12,
    borderRadius: 10,
    backgroundColor: COLORS.bg,
  },
  infoText: { fontSize: 10, color: COLORS.text, lineHeight: 15 },
});
