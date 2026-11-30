import React from 'react';
import { View, ScrollView, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import HistoryItem from './HistoryItem';
import EmptyState from './EmptyState';
import { LoadingState, ErrorState } from './StateViews';
import { useAsync } from '../hooks/useAsync';
import { getHistory } from '../services/investigationsService';
import { COLORS } from '../constants/theme';

// "History" tab. Pattern for every data tab: useAsync -> loading / error / empty / data.
export default function HistoryTab({ patientId }) {
  const { data, loading, error, reload } = useAsync(() => getHistory(patientId), [patientId]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState onRetry={reload} />;
  if (!data.length) return <EmptyState text="No history recorded yet" />;

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
      <View style={styles.titleRow}>
        <Ionicons name="document-text-outline" size={15} color={COLORS.text} />
        <Text style={styles.title}>History</Text>
      </View>
      {data.map((item) => (
        <HistoryItem key={item.id} item={item} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginLeft: 8 },
});
