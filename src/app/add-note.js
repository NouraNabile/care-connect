import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import GreenHeader from '../components/GreenHeader';
import NoteForm from '../components/NoteForm';
import NoteSavedSheet from '../components/NoteSavedSheet';
import { useNotes } from '../context/NotesContext';
import { COLORS } from '../constants/theme';
import { PATIENT } from '../data/mock';

export default function AddNote() {
  const router = useRouter();
  const { addNote } = useNotes();
  const [saved, setSaved] = useState(null);

  const handleSave = (values) => {
    // TODO: send the note to your API here
    setSaved(addNote(values));
  };

  return (
    <View style={styles.screen}>
      <GreenHeader title="Add Note" onBack={() => router.back()} />
      <View style={styles.body}>
        <NoteForm
          patient={PATIENT}
          patientLine={`MRN: ${PATIENT.mrn}`}
          onSubmit={handleSave}
        />
      </View>

      <NoteSavedSheet
        visible={!!saved}
        note={saved}
        onViewNotes={() => {
          setSaved(null);
          router.replace('/notes');
        }}
        onBackToSchedule={() => {
          setSaved(null);
          router.replace('/schedule');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.green },
  body: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
});
