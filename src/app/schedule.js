import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AppointmentCard from '../components/AppointmentCard';
import BottomNav from '../components/BottomNav';
import { COLORS } from '../constants/theme';
import { APPOINTMENTS, TODAY } from '../data/mock';

export default function Schedule() {
  const router = useRouter();

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: COLORS.white }}>
        <View style={styles.header}>
          <Ionicons name="menu" size={24} color={COLORS.text} />
          <Text style={styles.title}>Schedule</Text>
          <Ionicons name="notifications-outline" size={22} color={COLORS.green} />
        </View>
      </SafeAreaView>

      <View style={styles.dateRow}>
        <Text style={styles.today}>Today</Text>
        <Text style={styles.date}>  •  {TODAY}</Text>
        <View style={{ flex: 1 }} />
        <Ionicons name="calendar-outline" size={18} color={COLORS.text} />
      </View>

      <FlatList
        data={APPOINTMENTS}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 90 }}
        renderItem={({ item }) => (
          <AppointmentCard
            item={item}
            onPress={() => router.push({ pathname: '/patient', params: { id: item.id } })}
          />
        )}
      />

      <TouchableOpacity style={styles.fab} activeOpacity={0.85} onPress={() => router.push('/patient-file')}>
        <Ionicons name="add" size={28} color={COLORS.white} />
      </TouchableOpacity>

      <BottomNav active="schedule" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.white },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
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
    bottom: 90,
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
