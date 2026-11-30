import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

// White header: optional back arrow (left), title (center or left), optional close X (right)
export default function ModalHeader({ title, onBack, onClose, align = 'center' }) {
  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: COLORS.white }}>
      <View style={styles.row}>
        <View style={styles.side}>
          {onBack && (
            <TouchableOpacity onPress={onBack} hitSlop={10}>
              <Ionicons name="arrow-back" size={22} color={COLORS.text} />
            </TouchableOpacity>
          )}
        </View>
        <Text style={[styles.title, align === 'left' && styles.left]}>{title}</Text>
        <View style={[styles.side, { alignItems: 'flex-end' }]}>
          {onClose && (
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color={COLORS.text} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  side: { width: 30 },
  title: { flex: 1, textAlign: 'center', fontSize: 15, fontWeight: '700', color: COLORS.text },
  left: { textAlign: 'left', marginLeft: 6 },
});
