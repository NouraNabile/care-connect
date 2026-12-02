import React, { useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import GreenHeader from '../components/GreenHeader';
import { LoadingState, ErrorState } from '../components/StateViews';
import { useAsync } from '../hooks/useAsync';
import { getFilesByIds, downloadFile } from '../services/investigationsService';
import { formatISODate } from '../utils/date';
import { COLORS } from '../constants/theme';

// One viewer for images and PDFs.   /file-viewer?ids=r1,r2&index=0
// `ids` is the whole group (e.g. all Rays) so the pager "1 / 2" can move between them.
export default function FileViewerScreen() {
  const { ids, index } = useLocalSearchParams();
  const router = useRouter();
  const idList = String(ids || '').split(',').filter(Boolean);
  const { data: files, loading, error, reload } = useAsync(() => getFilesByIds(idList), [ids]);
  const [i, setI] = useState(Number(index) || 0);

  const file = files?.[i];

  const handleDownload = async () => {
    try {
      await downloadFile(file);
      Alert.alert('Download started', file.name);
    } catch (e) {
      Alert.alert('Download failed', 'Please try again.');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.green }}>
      <GreenHeader
        title={file?.name || ''}
        onBack={() => router.back()}
        right={
          !!file && (
            <TouchableOpacity onPress={handleDownload} hitSlop={10}>
              <Ionicons name="download-outline" size={20} color={COLORS.white} />
            </TouchableOpacity>
          )
        }
      />

      {loading ? (
        <LoadingState />
      ) : error || !file ? (
        <ErrorState message="Could not open this file" onRetry={reload} />
      ) : file.kind === 'pdf' ? (
        <PdfStage file={file} />
      ) : (
        <ImageStage file={file} />
      )}

      {!!file && (
        <Pager
          index={i}
          total={files.length}
          onPrev={() => setI((n) => Math.max(0, n - 1))}
          onNext={() => setI((n) => Math.min(files.length - 1, n + 1))}
        />
      )}
    </View>
  );
}

// Image on the dark green stage. Without `url` (mock mode) a placeholder is shown.
function ImageStage({ file }) {
  return (
    <View style={styles.imageStage}>
      {file.url ? (
        <Image source={{ uri: file.url }} style={{ width: '100%', height: '70%' }} resizeMode="contain" />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Ionicons name="image-outline" size={44} color="rgba(255,255,255,0.5)" />
          <Text style={styles.placeholderText}>Image preview (mock data)</Text>
        </View>
      )}
    </View>
  );
}

// PDF page. In mock mode the design's lab table is drawn from `file.report`.
// TODO (integration phase): with a real `file.url` open the actual PDF - react-native-pdf needs a
// dev build (not Expo Go); the alternative is opening it with expo-web-browser. Decide then.
function PdfStage({ file }) {
  const r = file.report;
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 110 }}>
      <View style={styles.page}>
        {r ? (
          <>
            <Text style={styles.reportTitle}>{r.title}</Text>
            <Text style={styles.reportMeta}>
              Patient Name: <Text style={styles.reportMetaBold}>{r.patientName}</Text>
            </Text>
            <Text style={styles.reportMeta}>Date: {formatISODate(r.date)}</Text>

            <View style={styles.tableHead}>
              <Text style={[styles.th, { flex: 1.2 }]}>TEST</Text>
              <Text style={[styles.th, { flex: 0.8 }]}>RESULT</Text>
              <Text style={[styles.th, { flex: 1.6 }]}>REFERENCE RANGE</Text>
            </View>
            {r.rows.map((row) => (
              <View key={row.test} style={styles.tr}>
                <Text style={[styles.td, { flex: 1.2 }]}>{row.test}</Text>
                <Text style={[styles.td, styles.tdBold, { flex: 0.8 }]}>{row.result}</Text>
                <Text style={[styles.td, styles.tdMuted, { flex: 1.6 }]}>{row.range}</Text>
              </View>
            ))}

            <View style={styles.comments}>
              <Text style={styles.commentsTitle}>Comments</Text>
              <Text style={styles.commentsText}>{r.comments}</Text>
            </View>
          </>
        ) : (
          <View style={{ alignItems: 'center', paddingVertical: 40 }}>
            <Ionicons name="document-text" size={40} color={COLORS.error} />
            <Text style={[styles.reportMeta, { marginTop: 10 }]}>PDF preview is not available</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

// ‹ 1 / 2 ›  pill at the bottom. Arrows fade out at the ends (a PDF is always 1 / 1).
function Pager({ index, total, onPrev, onNext }) {
  return (
    <View style={styles.pagerWrap} pointerEvents="box-none">
      <View style={styles.pager}>
        <TouchableOpacity onPress={onPrev} disabled={index === 0} hitSlop={10}>
          <Ionicons name="chevron-back" size={16} color={COLORS.white} style={index === 0 && { opacity: 0.3 }} />
        </TouchableOpacity>
        <Text style={styles.pagerText}>
          {index + 1} / {total}
        </Text>
        <TouchableOpacity onPress={onNext} disabled={index >= total - 1} hitSlop={10}>
          <Ionicons
            name="chevron-forward"
            size={16}
            color={COLORS.white}
            style={index >= total - 1 && { opacity: 0.3 }}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  imageStage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  imagePlaceholder: {
    width: '90%',
    height: '60%',
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: { fontSize: 10, color: 'rgba(255,255,255,0.6)', marginTop: 8 },
  page: { backgroundColor: COLORS.white, borderRadius: 14, padding: 16 },
  reportTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  reportMeta: { fontSize: 10, color: COLORS.muted, marginTop: 6 },
  reportMetaBold: { color: COLORS.text, fontWeight: '700' },
  tableHead: {
    flexDirection: 'row',
    marginTop: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  th: { fontSize: 8, fontWeight: '700', color: COLORS.text },
  tr: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  td: { fontSize: 10, color: COLORS.text },
  tdBold: { fontWeight: '700' },
  tdMuted: { color: COLORS.muted, fontSize: 9 },
  comments: {
    marginTop: 16,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  commentsTitle: { fontSize: 10, fontWeight: '700', color: COLORS.text },
  commentsText: { fontSize: 10, color: COLORS.muted, marginTop: 4 },
  pagerWrap: { position: 'absolute', left: 0, right: 0, bottom: 28, alignItems: 'center' },
  pager: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  pagerText: { fontSize: 11, color: COLORS.white, marginHorizontal: 18, fontWeight: '700' },
});
