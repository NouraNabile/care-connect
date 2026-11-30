import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

export default function EmptyState({ text = 'Nothing here yet' }) {
  return (
    <View style={styles.wrap}>
      <Ionicons name="folder-open-outline" size={36} color={COLORS.placeholder} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: 60 },
  text: { marginTop: 10, fontSize: 12, color: COLORS.muted },
});
