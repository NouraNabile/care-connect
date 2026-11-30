import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Avatar from './Avatar';
import { COLORS } from '../constants/theme';

export default function PatientMini({ initials, name, line }) {
  return (
    <View style={styles.row}>
      <Avatar initials={initials} color={COLORS.green} size={34} />
      <View style={{ marginLeft: 10 }}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.line}>{line}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 14,
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  name: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  line: { fontSize: 10, color: COLORS.muted, marginTop: 2 },
});
