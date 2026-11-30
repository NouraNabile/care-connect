import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

// Dark green header: back arrow + title
export default function GreenHeader({ title, onBack }) {
  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: COLORS.green }}>
      <View style={styles.row}>
        <TouchableOpacity onPress={onBack} hitSlop={10}>
          <Ionicons name="arrow-back" size={22} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.title}>{title}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  title: { marginLeft: 14, color: COLORS.white, fontSize: 16, fontWeight: '700' },
});
