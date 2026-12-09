import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NOTIFICATION_STYLE, FALLBACK_STYLE } from '../utils/notificationRoutes';
import { timeAgo } from '../utils/date';
import { COLORS } from '../constants/theme';

// One row of the Notifications list: coloured icon | title + text + time | unread dot.
export default function NotificationItem({ item, onPress }) {
  const st = NOTIFICATION_STYLE[item.type] || FALLBACK_STYLE;
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={() => onPress(item)} style={[styles.row, !item.read && styles.unread]}>
      <View style={[styles.icon, { backgroundColor: st.bg }]}>
        <Ionicons name={st.icon} size={18} color={st.fg} />
      </View>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={[styles.title, !item.read && { fontWeight: '700' }]}>{item.title}</Text>
        <Text style={styles.body} numberOfLines={2}>
          {item.body}
        </Text>
        <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
      </View>
      {!item.read && <View style={styles.dot} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: COLORS.cardBorder },
  unread: { backgroundColor: '#F6FAF7' },
  icon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  body: { fontSize: 10, color: COLORS.muted, marginTop: 3, lineHeight: 15 },
  time: { fontSize: 9, color: COLORS.placeholder, marginTop: 5 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.green, marginTop: 6, marginLeft: 8 },
});
