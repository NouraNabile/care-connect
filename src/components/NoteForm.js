import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import PatientMini from './PatientMini';
import FileRow from './FileRow';
import PrimaryButton from './PrimaryButton';
import { COLORS } from '../constants/theme';
import { TODAY } from '../data/mock';

const MAX = 500;
const MAX_FILE = 10 * 1024 * 1024;

const Label = ({ text, optional, required }) => (
  <Text style={styles.label}>
    {text}
    {optional && <Text style={styles.optional}> (Optional)</Text>}
    {required && <Text style={{ color: COLORS.error }}> *</Text>}
  </Text>
);

// Shared form for "Add Note" and "Note Details"
export default function NoteForm({ initial = {}, patient, patientLine, onSubmit }) {
  const [title, setTitle] = useState(initial.title || '');
  const [body, setBody] = useState(initial.body || '');
  const [date, setDate] = useState(initial.date || TODAY);
  const [attachment, setAttachment] = useState(initial.attachment || null);
  const [error, setError] = useState('');

  const pickFile = async () => {
    const res = await DocumentPicker.getDocumentAsync({
      type: ['application/pdf', 'image/jpeg', 'image/png'],
      copyToCacheDirectory: true,
    });
    if (res.canceled) return;
    const f = res.assets[0];
    if (f.size && f.size > MAX_FILE) {
      setError('File is larger than 10MB');
      return;
    }
    setError('');
    const ext = (f.name.split('.').pop() || 'FILE').toUpperCase();
    const size = f.size ? `${Math.max(1, Math.round(f.size / 1024))} KB` : '';
    setAttachment({ name: f.name, meta: `${ext}${size ? ' • ' + size : ''}`, uri: f.uri });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <PatientMini initials={patient.initials} name={patient.name} line={patientLine} />

        <Label text="Note Title" optional />
        <TextInput
          style={styles.input}
          placeholder="e.g. Follow up, Advice, Reminder"
          placeholderTextColor={COLORS.placeholder}
          value={title}
          onChangeText={setTitle}
        />

        <Label text="Note" required />
        <View>
          <TextInput
            style={[styles.input, styles.area]}
            placeholder="Write your note here..."
            placeholderTextColor={COLORS.placeholder}
            multiline
            maxLength={MAX}
            value={body}
            onChangeText={setBody}
          />
          <Text style={styles.counter}>
            {body.length}/{MAX}
          </Text>
        </View>

        <Label text="Note Date" />
        <View style={[styles.input, styles.dateBox]}>
          <TextInput
            style={{ flex: 1, fontSize: 12, color: COLORS.text }}
            value={date}
            onChangeText={setDate}
          />
          <Ionicons name="calendar-outline" size={16} color={COLORS.muted} />
        </View>

        <Label text="Add Attachment" optional />
        {attachment ? (
          <FileRow name={attachment.name} meta={attachment.meta} onRemove={() => setAttachment(null)} />
        ) : (
          <TouchableOpacity style={styles.upload} onPress={pickFile} activeOpacity={0.8}>
            <Ionicons name="cloud-upload-outline" size={22} color={COLORS.green} />
            <Text style={styles.uploadTitle}>Add File</Text>
            <Text style={styles.uploadHint}>PDF, JPG, PNG up to 10MB</Text>
          </TouchableOpacity>
        )}
        {!!error && <Text style={styles.error}>{error}</Text>}
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <PrimaryButton
          title="Save"
          disabled={!body.trim()}
          onPress={() => onSubmit({ title, body: body.trim(), date, attachment })}
        />
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 12, fontWeight: '700', color: COLORS.text, marginBottom: 6, marginTop: 14 },
  optional: { fontWeight: '400', color: COLORS.muted, fontSize: 10 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 12,
    color: COLORS.text,
    backgroundColor: COLORS.white,
  },
  area: { height: 100, paddingTop: 10, textAlignVertical: 'top' },
  counter: { position: 'absolute', right: 10, bottom: 6, fontSize: 9, color: COLORS.muted },
  dateBox: { flexDirection: 'row', alignItems: 'center' },
  upload: {
    alignItems: 'center',
    paddingVertical: 20,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.border,
    borderRadius: 10,
    backgroundColor: COLORS.bg,
  },
  uploadTitle: { fontSize: 12, fontWeight: '700', color: COLORS.green, marginTop: 6 },
  uploadHint: { fontSize: 9, color: COLORS.muted, marginTop: 2 },
  error: { color: COLORS.error, fontSize: 11, marginTop: 6 },
});
