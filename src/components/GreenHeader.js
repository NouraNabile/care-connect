import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

// Dark green top bar used by the detail screens: [back] title [right action].
// `right` is any node (e.g. a download icon button); without it a spacer keeps the title centered.
export default function GreenHeader({ title, onBack, right }) {
  return (
    <SafeAreaView edges={['top']} style={styles.wrap}>
      <View style={styles.row}>
        {onBack ? (
          <TouchableOpacity onPress={onBack} hitSlop={10} style={styles.side}>
            <Ionicons name="arrow-back" size={20} color={COLORS.white} />
          </TouchableOpacity>
        ) : (
          <View style={styles.side} /> // root tab screens have no back arrow
        )}
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <View style={[styles.side, { alignItems: 'flex-end' }]}>{right}</View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: COLORS.green },
  row: { height: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 },
  side: { width: 32 },
  title: { flex: 1, textAlign: 'center', fontSize: 14, fontWeight: '700', color: COLORS.white },
});
