import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Avatar from './Avatar';
import { COLORS } from '../constants/theme';

// Dark green header with back arrow, avatar, name and call / menu icons
export default function PatientHeader({ name, subtitle, initials, onBack, onCall }) {
  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: COLORS.green }}>
      <View style={styles.row}>
        <TouchableOpacity onPress={onBack} hitSlop={10}>
          <Ionicons name="arrow-back" size={22} color={COLORS.white} />
        </TouchableOpacity>
        <View style={{ marginLeft: 12 }}>
          <Avatar initials={initials} color={COLORS.green} size={38} inverted />
        </View>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.sub}>{subtitle}</Text>
        </View>
        <TouchableOpacity onPress={onCall} hitSlop={10} style={{ marginRight: 14 }}>
          <Ionicons name="call-outline" size={20} color={COLORS.white} />
        </TouchableOpacity>
        <Ionicons name="ellipsis-vertical" size={20} color={COLORS.white} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  name: { color: COLORS.white, fontSize: 15, fontWeight: '700' },
  sub: { color: '#C9D8CE', fontSize: 11, marginTop: 2 },
});
