import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import GreenHeader from '../components/GreenHeader';
import SegmentedToggle from '../components/SegmentedToggle';
import { COLORS } from '../constants/theme';

// PLACEHOLDER CONTENT. The app stores require a privacy policy before publishing, and because the app
// holds patient health data the real text must be written / approved by a legal advisor.
// Replace the `body` strings (or load the text from the backend / open a web page instead).
const DOCS = {
  'Privacy Policy': [
    ['What data the app handles', 'Patient records, visit history, investigation files and the doctor\'s account data.'],
    ['How the data is used', 'Only to run the clinic: appointments, medical history and investigations.'],
    ['Storage and security', 'Where the data is stored, how it is encrypted and who can access it.'],
    ['Sharing', 'When (and with whom) data may be shared, for example links sent to patients.'],
    ['Retention and your rights', 'How long data is kept and how a patient can ask for it to be corrected or deleted.'],
    ['Contact', 'Who to contact about privacy questions.'],
  ],
  'Terms of Use': [
    ['Using the app', 'Who may use CareConnect and for what purpose.'],
    ['Accounts', 'Keeping the login private and responsibility for activity under the account.'],
    ['Medical responsibility', 'The app supports the doctor; clinical decisions remain the doctor\'s responsibility.'],
    ['Availability', 'Planned maintenance and service interruptions.'],
    ['Changes', 'How changes to these terms are announced.'],
    ['Contact', 'Who to contact about these terms.'],
  ],
};

export default function Legal() {
  const router = useRouter();
  const [tab, setTab] = useState('Privacy Policy');
  return (
    <View style={styles.screen}>
      <GreenHeader title="Privacy & Terms" onBack={() => router.back()} />
      <View style={styles.body}>
        <View style={{ padding: 16, paddingBottom: 8 }}>
          <SegmentedToggle options={Object.keys(DOCS)} value={tab} onChange={setTab} />
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 8 }} showsVerticalScrollIndicator={false}>
          <View style={styles.notice}>
            <Text style={styles.noticeText}>
              Placeholder text. Replace it with the legal text approved for CareConnect before the app is published.
            </Text>
          </View>
          {DOCS[tab].map(([title, body], i) => (
            <View key={title} style={{ marginBottom: 16 }}>
              <Text style={styles.heading}>
                {i + 1}. {title}
              </Text>
              <Text style={styles.text}>{body}</Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.green },
  body: { flex: 1, backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, marginTop: 4, overflow: 'hidden' },
  notice: { backgroundColor: COLORS.orangeLight, borderRadius: 10, padding: 12, marginBottom: 18 },
  noticeText: { fontSize: 10, color: COLORS.text, lineHeight: 15 },
  heading: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  text: { fontSize: 11, color: COLORS.muted, lineHeight: 17, marginTop: 4 },
});
