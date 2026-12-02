import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import FileThumb from './FileThumb';
import { COLORS } from '../constants/theme';
import { formatISODate, formatSize } from '../utils/date';

const CATEGORY = { rays: 'Rays', labs: 'Labs' };

// A file the patient uploaded through a link: thumb | name, meta, category | ⋮ menu.
// Tap the row to open it; tap ⋮ for View / Download.
export default function LinkFileRow({ file, onPress, onMenu }) {
  return (
    <TouchableOpacity activeOpacity={0.85} style={styles.row} onPress={() => onPress?.(file)}>
      <FileThumb file={file} size={44} />
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={styles.name} numberOfLines={1}>
          {file.name}
        </Text>
        <Text style={styles.meta}>
          {formatISODate(file.uploadedAt)} • {file.format} • {formatSize(file.sizeKb)}
        </Text>
        <Text style={styles.cat}>{CATEGORY[file.category] || ''}</Text>
      </View>
      <TouchableOpacity hitSlop={10} onPress={() => onMenu?.(file)}>
        <Ionicons name="ellipsis-vertical" size={16} color={COLORS.muted} />
      </TouchableOpacity>
    </TouchableOpacity>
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
    backgroundColor: COLORS.white,
    marginBottom: 8,
  },
  name: { fontSize: 11, fontWeight: '700', color: COLORS.text },
  meta: { fontSize: 9, color: COLORS.muted, marginTop: 2 },
  cat: { fontSize: 9, color: COLORS.green, marginTop: 2 },
});
