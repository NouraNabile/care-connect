import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import InvestigationSection from './InvestigationSection';
import SentLinksSection from './SentLinksSection';
import SendLinkModal from './SendLinkModal';
import LinkSentModal from './LinkSentModal';
import PrimaryButton from './PrimaryButton';
import { LoadingState, ErrorState } from './StateViews';
import { useAsync } from '../hooks/useAsync';
import { getInvestigations, downloadFile } from '../services/investigationsService';
import { sendLink, getPatientLinks } from '../services/linksService';
import { copyText } from '../utils/clipboard';
import { COLORS } from '../constants/theme';

// "Investigation" tab: Rays + Labs, Sent Links, and the pinned "Send Link to Patient" button.
export default function InvestigationTab({ patient }) {
  const router = useRouter();
  const { data, loading, error, reload } = useAsync(() => getInvestigations(patient.id), [patient.id]);
  const links = useAsync(() => getPatientLinks(patient.id), [patient.id]);

  // Coming back from the link details screen (cancelled / resent) refreshes the list.
  useFocusEffect(
    useCallback(() => {
      links.reload();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [patient.id])
  );

  const [showSend, setShowSend] = useState(false); // channel + note modal
  const [sending, setSending] = useState(false);
  const [sentLink, setSentLink] = useState(null); // result of the POST; non-null => success sheet

  const handleSend = async ({ channel, note }) => {
    setSending(true);
    try {
      const link = await sendLink(patient.id, {
        channel,
        phone: patient.phone,
        email: patient.email,
        note,
      });
      if (channel === 'copy') await copyText(link.url);
      setShowSend(false);
      setSentLink(link);
      links.reload();
    } catch (e) {
      Alert.alert('Could not send link', e?.message || 'Please check your connection and try again.');
    } finally {
      setSending(false); // always re-enable the button
    }
  };

  const openLink = (id) => router.push({ pathname: '/investigation-link', params: { id } });

  // View opens the viewer with the whole section's file ids so it can page between them.
  const handleView = (file, files) =>
    router.push({
      pathname: '/file-viewer',
      params: { ids: files.map((f) => f.id).join(','), index: String(files.findIndex((f) => f.id === file.id)) },
    });

  const handleDownload = async (file) => {
    try {
      await downloadFile(file);
      Alert.alert('Download started', file.name);
    } catch (e) {
      Alert.alert('Download failed', 'Please try again.');
    }
  };

  return (
    <View style={{ flex: 1 }}>
      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
          <View style={styles.titleRow}>
            <Ionicons name="flask-outline" size={15} color={COLORS.text} />
            <Text style={styles.title}>Investigation</Text>
          </View>
          <InvestigationSection title="Rays" files={data.rays} onView={handleView} onDownload={handleDownload} />
          <InvestigationSection title="Labs" files={data.labs} onView={handleView} onDownload={handleDownload} />
          <SentLinksSection links={links.data} onPress={(l) => openLink(l.id)} />
        </ScrollView>
      )}

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <PrimaryButton title="Send Link to Patient" icon="link-outline" onPress={() => setShowSend(true)} />
      </SafeAreaView>

      <SendLinkModal
        visible={showSend}
        patient={patient}
        sending={sending}
        onClose={() => setShowSend(false)}
        onSend={handleSend}
      />

      <LinkSentModal
        visible={!!sentLink}
        link={sentLink}
        patientName={patient.name}
        onViewLinks={() => {
          const id = sentLink.id;
          setSentLink(null);
          openLink(id); // "View Sent Links" opens that link's details directly
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { paddingHorizontal: 16, paddingBottom: 8 },
  titleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginLeft: 8 },
});
