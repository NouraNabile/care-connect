import React from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

// Shown while a service call is in flight.
export function LoadingState() {
  return (
    <View style={styles.wrap}>
      <ActivityIndicator color={COLORS.green} />
    </View>
  );
}

// Shown when a service call throws. `onRetry` is the `reload` from useAsync.
export function ErrorState({ message = 'Something went wrong', onRetry }) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.text}>{message}</Text>
      {!!onRetry && (
        <TouchableOpacity onPress={onRetry} style={styles.retry} activeOpacity={0.85}>
          <Text style={styles.retryText}>Try again</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: 60 },
  text: { fontSize: 12, color: COLORS.muted },
  retry: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.green,
  },
  retryText: { fontSize: 12, fontWeight: '700', color: COLORS.green },
});
