import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

export default function FileRow({ name, meta, onDownload, onRemove }) {
  return (
    <View style={styles.row}>
      <View style={styles.icon}>
        <Ionicons name="document-text" size={16} color={COLORS.error} />
      </View>
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.meta}>{meta}</Text>
      </View>
      {onRemove ? (
        <TouchableOpacity onPress={onRemove} hitSlop={8}>
          <Ionicons name="close-circle-outline" size={18} color={COLORS.muted} />
        </TouchableOpacity>
      ) : (
        <TouchableOpacity onPress={onDownload} hitSlop={8}>
          <Ionicons name="download-outline" size={18} color={COLORS.text} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  icon: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: '#FBE9E7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  meta: { fontSize: 9, color: COLORS.muted, marginTop: 2 },
});
