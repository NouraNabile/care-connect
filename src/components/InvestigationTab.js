import React, { useState } from 'react';
import { View, Text, ScrollView, Alert, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import InvestigationSection from './InvestigationSection';
import LinkSentModal from './LinkSentModal';
import PrimaryButton from './PrimaryButton';
import { LoadingState, ErrorState } from './StateViews';
import { useAsync } from '../hooks/useAsync';
import { getInvestigations, sendInvestigationLink } from '../services/investigationsService';
import { COLORS } from '../constants/theme';

// "Investigation" tab: Rays + Labs lists and the pinned "Send Link to Patient" button.
export default function InvestigationTab({ patient }) {
  const { data, loading, error, reload } = useAsync(() => getInvestigations(patient.id), [patient.id]);

  const [sending, setSending] = useState(false);
  const [sentLink, setSentLink] = useState(null); // result of the POST; non-null => modal visible

  const handleSend = async () => {
    setSending(true);
    try {
      const link = await sendInvestigationLink(patient.id, {
        channel: 'whatsapp',
        phone: patient.phone,
      });
      setSentLink(link);
    } catch (e) {
      Alert.alert('Could not send link', 'Please check your connection and try again.');
    } finally {
      setSending(false); // always re-enable the button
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
          {/* TODO (step 3): onView opens the file viewer screen, onDownload saves the file */}
          <InvestigationSection title="Rays" files={data.rays} />
          <InvestigationSection title="Labs" files={data.labs} />
        </ScrollView>
      )}

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <PrimaryButton
          title={sending ? 'Sending...' : 'Send Link to Patient'}
          icon="link-outline"
          disabled={sending}
          onPress={handleSend}
        />
      </SafeAreaView>

      <LinkSentModal
        visible={!!sentLink}
        link={sentLink}
        patientName={patient.name}
        // TODO (step 2): navigate to the "Investigation Link Details" screen with sentLink.id
        onViewLinks={() => setSentLink(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { paddingHorizontal: 16, paddingBottom: 8 },
  titleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginLeft: 8 },
});
