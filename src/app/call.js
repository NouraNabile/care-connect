import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Avatar from '../components/Avatar';
import { COLORS } from '../constants/theme';
import { PATIENT } from '../data/mock';

const CallButton = ({ icon, label, active, onPress }) => (
  <View style={{ alignItems: 'center' }}>
    <TouchableOpacity
      style={[styles.circle, active && { backgroundColor: COLORS.white }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Ionicons name={icon} size={22} color={active ? COLORS.green : COLORS.white} />
    </TouchableOpacity>
    <Text style={styles.btnLabel}>{label}</Text>
  </View>
);

export default function Call() {
  const router = useRouter();
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.center}>
        <View style={styles.avatarRing}>
          <Avatar initials={PATIENT.initials} color={COLORS.white} size={96} />
        </View>
        <Text style={styles.name}>{PATIENT.name}</Text>
        <Text style={styles.phone}>{PATIENT.phone.replace(/ /g, ' ')}</Text>
        <Text style={styles.status}>Calling...</Text>
      </View>

      <View style={styles.row}>
        <CallButton
          icon={muted ? 'mic-off' : 'mic-off-outline'}
          label="Mute"
          active={muted}
          onPress={() => setMuted(!muted)}
        />
        <CallButton icon="keypad-outline" label="Keypad" />
        <CallButton
          icon="volume-high-outline"
          label="Speaker"
          active={speaker}
          onPress={() => setSpeaker(!speaker)}
        />
      </View>

      <TouchableOpacity style={styles.end} onPress={() => router.back()} activeOpacity={0.85}>
        <Ionicons name="call" size={28} color={COLORS.white} style={{ transform: [{ rotate: '135deg' }] }} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0B3D20', alignItems: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  avatarRing: {
    width: 116,
    height: 116,
    borderRadius: 58,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { color: COLORS.white, fontSize: 22, fontWeight: '700', marginTop: 18 },
  phone: { color: '#C9D8CE', fontSize: 13, marginTop: 6 },
  status: { color: '#C9D8CE', fontSize: 12, marginTop: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-around', alignSelf: 'stretch', paddingHorizontal: 30 },
  circle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnLabel: { color: COLORS.white, fontSize: 11, marginTop: 8 },
  end: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#D32F2F',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 36,
    marginBottom: 30,
  },
});
