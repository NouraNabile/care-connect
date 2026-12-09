import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AppointmentCard from '../../components/AppointmentCard';
import MenuButton from '../../components/MenuButton';
import BellButton from '../../components/BellButton';
import EmptyState from '../../components/EmptyState';
import { LoadingState, ErrorState } from '../../components/StateViews';
import { useAsync } from '../../hooks/useAsync';
import { useRefreshOnFocus } from '../../hooks/useRefreshOnFocus';
import { getAppointments } from '../../services/scheduleService';
import { toYMD, formatDate } from '../../utils/date';
import { COLORS } from '../../constants/theme';

// Tab 2. The bottom bar now comes from the (tabs) layout, so this screen no longer draws it.
export default function Schedule() {
  const router = useRouter();
  const { data, loading, error, reload } = useAsync(() => getAppointments(toYMD(new Date())), []);
  useRefreshOnFocus(reload);

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: COLORS.white }}>
        <View style={styles.header}>
          <MenuButton />
          <Text style={styles.title}>Schedule</Text>
          <BellButton />
        </View>
      </SafeAreaView>

      <View style={styles.dateRow}>
        <Text style={styles.today}>Today</Text>
        <Text style={styles.date}>  •  {formatDate(new Date())}</Text>
        <View style={{ flex: 1 }} />
        <Ionicons name="calendar-outline" size={18} color={COLORS.text} />
      </View>

      {loading && !data ? (
        <LoadingState />
      ) : error && !data ? (
        <ErrorState onRetry={reload} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 90 }}
          ListEmptyComponent={<EmptyState text="No appointments today" />}
          renderItem={({ item }) => (
            <AppointmentCard
              item={item}
              onPress={() => router.push({ pathname: '/patient', params: { id: item.patientId } })}
            />
          )}
        />
      )}

      <TouchableOpacity style={styles.fab} activeOpacity={0.85} onPress={() => router.push('/patient-file')}>
        <Ionicons name="add" size={28} color={COLORS.white} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.white },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  title: { flex: 1, marginLeft: 12, fontSize: 18, fontWeight: '700', color: COLORS.text },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: COLORS.bg,
    marginBottom: 12,
  },
  today: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  date: { fontSize: 12, color: COLORS.muted },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24, // the tab bar is outside this screen now
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
});
