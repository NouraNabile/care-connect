import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import PrimaryButton from '../components/PrimaryButton';
import { COLORS } from '../constants/theme';
import { PATIENT } from '../data/mock';

export default function VisitScheduled() {
  const router = useRouter();
  const { type, date, start, end } = useLocalSearchParams();

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.center}>
        <View style={styles.ring}>
          <View style={styles.inner}>
            <Ionicons name="checkmark" size={30} color={COLORS.green} />
          </View>
        </View>
        <Text style={styles.title}>Visit Scheduled!</Text>
        <Text style={styles.name}>{PATIENT.name}</Text>
        <Text style={styles.line}>
          {date} • {start} - {end}
        </Text>
        <Text style={styles.line}>Visit Type: {type}</Text>
      </View>

      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <PrimaryButton
          title="Go to Visit"
          onPress={() => router.replace({ pathname: '/patient', params: { id: '1', tab: 'Visits' } })}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.white },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 },
  ring: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: COLORS.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.green,
  },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.green, marginTop: 22, marginBottom: 14 },
  name: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  line: { fontSize: 11, color: COLORS.text, marginBottom: 6 },
});
