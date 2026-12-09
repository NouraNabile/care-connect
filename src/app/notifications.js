import React, { useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import GreenHeader from '../components/GreenHeader';
import NotificationItem from '../components/NotificationItem';
import EmptyState from '../components/EmptyState';
import { LoadingState, ErrorState } from '../components/StateViews';
import { usePagedList } from '../hooks/usePagedList';
import { useRefreshOnFocus } from '../hooks/useRefreshOnFocus';
import { listNotifications, markAsRead, markAllAsRead } from '../services/notificationsService';
import { routeFor } from '../utils/notificationRoutes';
import { toYMD } from '../utils/date';
import { COLORS } from '../constants/theme';

// Notifications: newest first, split into "Today" and "Earlier", endless scroll.
// Tapping one marks it read and opens the screen it is about (see utils/notificationRoutes.js).
// When the backend exists the same list is fed by the server (+ push messages for new ones).
export default function Notifications() {
  const router = useRouter();
  const list = usePagedList((cursor) => listNotifications({ cursor }), []);
  useRefreshOnFocus(list.reload); // coming back from the opened screen shows the new read state

  // flat rows: section headers and notifications in one list
  const rows = useMemo(() => {
    const today = toYMD(new Date());
    const out = [];
    let last = null;
    list.items.forEach((n) => {
      const section = toYMD(new Date(n.createdAt)) === today ? 'Today' : 'Earlier';
      if (section !== last) {
        out.push({ kind: 'header', key: `h-${section}`, title: section });
        last = section;
      }
      out.push({ kind: 'item', key: n.id, n });
    });
    return out;
  }, [list.items]);

  const unread = list.meta?.unreadCount || 0;

  const open = async (n) => {
    if (!n.read) {
      try {
        await markAsRead(n.id);
      } catch (e) {
        // not being able to mark it read must not stop the doctor from opening it
      }
    }
    const to = routeFor(n.target);
    if (to) router.push(to);
    else list.reload();
  };

  const markAll = async () => {
    await markAllAsRead();
    list.reload();
  };

  return (
    <View style={styles.screen}>
      <GreenHeader
        title="Notifications"
        onBack={() => router.back()}
        right={
          unread > 0 ? (
            <TouchableOpacity onPress={markAll} hitSlop={10}>
              <Ionicons name="checkmark-done-outline" size={22} color={COLORS.white} />
            </TouchableOpacity>
          ) : null
        }
      />
      <View style={styles.body}>
        {!!unread && <Text style={styles.summary}>{unread} unread</Text>}
        <FlatList
          data={rows}
          keyExtractor={(r) => r.key}
          onEndReached={list.loadMore}
          onEndReachedThreshold={0.4}
          renderItem={({ item }) =>
            item.kind === 'header' ? (
              <Text style={styles.section}>{item.title}</Text>
            ) : (
              <NotificationItem item={item.n} onPress={open} />
            )
          }
          ListEmptyComponent={
            list.loading ? (
              <LoadingState />
            ) : list.error ? (
              <ErrorState onRetry={list.reload} />
            ) : (
              <EmptyState text="No notifications yet" />
            )
          }
          ListFooterComponent={list.loadingMore ? <ActivityIndicator color={COLORS.green} style={{ margin: 16 }} /> : null}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.green },
  body: { flex: 1, backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, overflow: 'hidden', marginTop: 4 },
  summary: { fontSize: 10, color: COLORS.muted, paddingHorizontal: 16, paddingTop: 14 },
  section: { fontSize: 10, fontWeight: '700', color: COLORS.muted, letterSpacing: 0.6, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 6, textTransform: 'uppercase' },
});
