import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { formatISODate, formatSize } from '../utils/date';

// Left thumbnail: real image when the API gives `thumbnailUrl`, otherwise a placeholder.
function Thumb({ file }) {
  if (file.thumbnailUrl) {
    return <Image source={{ uri: file.thumbnailUrl }} style={styles.thumb} />;
  }
  const isPdf = file.kind === 'pdf';
  return (
    <View style={[styles.thumb, styles.thumbPlaceholder, isPdf && { backgroundColor: '#FBE9E7' }]}>
      <Ionicons
        name={isPdf ? 'document-text' : 'image-outline'}
        size={20}
        color={isPdf ? COLORS.error : COLORS.muted}
      />
    </View>
  );
}

// One file row: thumbnail | name + meta | View + Download (as in the design).
function FileCard({ file, onView, onDownload }) {
  const meta = [
    file.uploadedBy === 'patient' ? 'Uploaded by patient' : 'Added by doctor',
    formatISODate(file.uploadedAt),
    file.format,
    formatSize(file.sizeKb),
  ].join(' • ');

  return (
    <View style={styles.card}>
      <Thumb file={file} />
      <View style={{ flex: 1, marginHorizontal: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name="document-outline" size={11} color={COLORS.green} />
          <Text style={styles.name} numberOfLines={1}>
            {' '}
            {file.name}
          </Text>
        </View>
        <Text style={styles.meta}>{meta}</Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.btn} onPress={() => onView?.(file)} activeOpacity={0.8}>
          <Ionicons name="eye-outline" size={12} color={COLORS.text} />
          <Text style={styles.btnText}>View</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btn} onPress={() => onDownload?.(file)} activeOpacity={0.8}>
          <Ionicons name="download-outline" size={12} color={COLORS.text} />
          <Text style={styles.btnText}>Download</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Titled block ("Rays" / "Labs"). With no files it renders the empty bordered box from the design.
export default function InvestigationSection({ title, files, onView, onDownload }) {
  return (
    <View style={{ marginBottom: 18 }}>
      <Text style={styles.title}>{title}</Text>
      {files.length === 0 ? (
        <View style={styles.empty} />
      ) : (
        files.map((f) => <FileCard key={f.id} file={f} onView={onView} onDownload={onDownload} />)
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 12, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  empty: { height: 52, borderRadius: 8, borderWidth: 1, borderColor: COLORS.cardBorder },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 8,
  },
  thumb: { width: 54, height: 54, borderRadius: 6 },
  thumbPlaceholder: { backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 11, fontWeight: '700', color: COLORS.text, flexShrink: 1 },
  meta: { fontSize: 8, color: COLORS.muted, marginTop: 3, lineHeight: 12 },
  actions: { flexDirection: 'row' },
  btn: {
    marginLeft: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    alignItems: 'center',
    minWidth: 46,
  },
  btnText: { fontSize: 8, color: COLORS.text, marginTop: 2 },
});
