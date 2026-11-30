import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

// icon: main Ionicons name, badge: Ionicons name for the small gold badge ('help' or 'checkmark')
export default function ScreenHeader({ icon, badge = 'help', title, subtitle, children }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.circle}>
        <Ionicons name={icon} size={42} color={COLORS.green} />
        <View style={styles.badge}>
          <Ionicons name={badge} size={13} color={COLORS.white} />
        </View>
      </View>
      <Text style={styles.title}>{title}</Text>
      {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', marginTop: 10 },
  circle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginTop: 22 },
  subtitle: {
    fontSize: 12,
    color: COLORS.text,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 17,
    paddingHorizontal: 6,
  },
});
