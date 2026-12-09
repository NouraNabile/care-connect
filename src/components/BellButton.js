import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAsync } from '../hooks/useAsync';
import { useRefreshOnFocus } from '../hooks/useRefreshOnFocus';
import { getUnreadCount } from '../services/notificationsService';
import { COLORS } from '../constants/theme';

// The bell with its unread badge. `light` = white icon for the green headers.
// The count refreshes every time the screen gets focus (e.g. after reading notifications).
export default function BellButton({ light = false }) {
  const router = useRouter();
  const { data, reload } = useAsync(getUnreadCount, []);
  useRefreshOnFocus(reload);
  const n = data || 0;

  return (
    <TouchableOpacity onPress={() => router.push('/notifications')} hitSlop={10}>
      <Ionicons name="notifications-outline" size={22} color={light ? COLORS.white : COLORS.green} />
      {n > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{n > 9 ? '9+' : n}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: -5,
    right: -6,
    minWidth: 15,
    height: 15,
    borderRadius: 8,
    paddingHorizontal: 3,
    backgroundColor: COLORS.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: 8, fontWeight: '700', color: COLORS.white },
});
