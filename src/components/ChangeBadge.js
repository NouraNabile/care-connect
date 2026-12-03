import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { changePercent } from '../utils/stats';
import { COLORS } from '../constants/theme';

// "↑ 18%" in green (up), red (down) or grey (no change), with "vs last month" under it.
// Computed here from the two raw counts - the API never sends percentages.
export default function ChangeBadge({ current, previous, compare, align = 'flex-end' }) {
  const { pct, dir } = changePercent(current, previous);
  const color = dir === 'up' ? COLORS.completed : dir === 'down' ? COLORS.error : COLORS.muted;
  return (
    <View style={{ alignItems: align }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {dir !== 'flat' && <Ionicons name={dir === 'up' ? 'arrow-up' : 'arrow-down'} size={12} color={color} />}
        <Text style={[styles.pct, { color }]}>{pct === null ? '—' : `${pct}%`}</Text>
      </View>
      {!!compare && <Text style={styles.compare}>{compare}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  pct: { fontSize: 12, fontWeight: '700', marginLeft: 2 },
  compare: { fontSize: 8, color: COLORS.muted, marginTop: 2 },
});
