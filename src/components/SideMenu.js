import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Modal, Animated, Dimensions, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Avatar from './Avatar';
import ConfirmModal from './ConfirmModal';
import { useAsync } from '../hooks/useAsync';
import { getProfile } from '../services/profileService';
import { logout } from '../services/authService';
import { initialsOf } from '../utils/avatar';
import { COLORS } from '../constants/theme';

const WIDTH = Math.min(320, Math.round(Dimensions.get('window').width * 0.78));
const APP_VERSION = '1.0.0'; // TODO: read from app.json (expo-constants) once the build is configured

// The ≡ menu: slides in from the left. Header = the logged-in doctor, then the items.
// Items match the agreed first release: My Profile, Clinic Settings, Privacy & Terms, Logout.
export default function SideMenu({ visible, onClose }) {
  const router = useRouter();
  const x = useRef(new Animated.Value(-WIDTH)).current;
  const [mounted, setMounted] = useState(visible);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const profile = useAsync(getProfile, [visible]); // fresh name/specialty every time it opens

  // slide in on open, slide out then unmount on close
  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.timing(x, { toValue: 0, duration: 220, useNativeDriver: true }).start();
    } else {
      Animated.timing(x, { toValue: -WIDTH, duration: 180, useNativeDriver: true }).start(() => setMounted(false));
    }
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (path) => {
    onClose();
    router.push(path);
  };

  const p = profile.data;
  const Item = ({ icon, label, onPress }) => (
    <TouchableOpacity style={styles.item} activeOpacity={0.8} onPress={onPress}>
      <Ionicons name={icon} size={20} color={COLORS.text} />
      <Text style={styles.itemText}>{label}</Text>
      <Ionicons name="chevron-forward" size={16} color={COLORS.placeholder} />
    </TouchableOpacity>
  );

  return (
    <>
      {mounted && (
        <Modal visible transparent animationType="none" onRequestClose={onClose}>
          <View style={{ flex: 1, flexDirection: 'row' }}>
            <Animated.View style={[styles.panel, { width: WIDTH, transform: [{ translateX: x }] }]}>
              <SafeAreaView style={{ flex: 1 }}>
                <View style={styles.head}>
                  <Avatar initials={p ? initialsOf(p.name.replace(/^dr\.?\s+/i, '')) : ''} color={COLORS.green} size={54} />
                  <Text style={styles.name} numberOfLines={1}>{p?.name || ' '}</Text>
                  <Text style={styles.sub} numberOfLines={1}>{p ? `${p.specialty} • ${p.clinicName}` : ' '}</Text>
                </View>

                <ScrollView style={{ flex: 1 }}>
                  <Item icon="person-outline" label="My Profile" onPress={() => go('/profile')} />
                  <Item icon="settings-outline" label="Clinic Settings" onPress={() => go('/clinic-settings')} />
                  <Item icon="shield-checkmark-outline" label="Privacy & Terms" onPress={() => go('/legal')} />
                </ScrollView>

                <View style={styles.bottom}>
                  <TouchableOpacity
                    style={styles.logout}
                    activeOpacity={0.8}
                    onPress={() => {
                      onClose();
                      setConfirmLogout(true);
                    }}
                  >
                    <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
                    <Text style={styles.logoutText}>Log out</Text>
                  </TouchableOpacity>
                  <Text style={styles.version}>CareConnect v{APP_VERSION}</Text>
                </View>
              </SafeAreaView>
            </Animated.View>
            {/* tapping the dimmed area closes the menu */}
            <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
          </View>
        </Modal>
      )}

      <ConfirmModal
        visible={confirmLogout}
        title="Log out?"
        message="You will need to sign in again to use the app."
        confirmText="Log out"
        cancelText="Stay"
        onCancel={() => setConfirmLogout(false)}
        onConfirm={async () => {
          setConfirmLogout(false);
          try {
            await logout();
          } finally {
            router.replace('/login'); // leave even if the server call failed
          }
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: COLORS.white },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  head: { padding: 20, paddingBottom: 18, borderBottomWidth: 1, borderBottomColor: COLORS.cardBorder },
  name: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: 12 },
  sub: { fontSize: 10, color: COLORS.muted, marginTop: 3 },
  item: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16 },
  itemText: { flex: 1, fontSize: 13, color: COLORS.text, marginLeft: 14 },
  bottom: { padding: 20, borderTopWidth: 1, borderTopColor: COLORS.cardBorder },
  logout: { flexDirection: 'row', alignItems: 'center' },
  logoutText: { fontSize: 13, fontWeight: '700', color: COLORS.error, marginLeft: 12 },
  version: { fontSize: 9, color: COLORS.placeholder, marginTop: 14 },
});
