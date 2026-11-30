import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import GreenHeader from '../components/GreenHeader';
import NoteForm from '../components/NoteForm';
import SuccessModal from '../components/SuccessModal';
import { useNotes } from '../context/NotesContext';
import { COLORS } from '../constants/theme';
import { PATIENT } from '../data/mock';

export default function NoteDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { notes, updateNote } = useNotes();
  const note = notes.find((n) => n.id === id);
  const [saved, setSaved] = useState(false);

  const handleSave = (values) => {
    // TODO: send the update to your API here
    updateNote(id, values);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      router.back();
    }, 1600);
  };

  return (
    <View style={styles.screen}>
      <GreenHeader title="Note Details" onBack={() => router.back()} />
      <View style={styles.body}>
        {note && (
          <NoteForm
            initial={note}
            patient={PATIENT}
            patientLine={PATIENT.patientId}
            onSubmit={handleSave}
          />
        )}
      </View>

      <SuccessModal
        visible={saved}
        message={'Your Note has been Saved\nSuccessfully'}
        onClose={() => {}}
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
