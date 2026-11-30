import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import GreenHeader from '../components/GreenHeader';
import NoteCard from '../components/NoteCard';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import SuccessModal from '../components/SuccessModal';
import { useNotes } from '../context/NotesContext';
import { COLORS } from '../constants/theme';

export default function Notes() {
  const router = useRouter();
  const { notes, deleteNote } = useNotes();
  const [deleteId, setDeleteId] = useState(null);
  const [deleted, setDeleted] = useState(false);

  const confirmDelete = () => {
    // TODO: call your delete API here
    deleteNote(deleteId);
    setDeleteId(null);
    setDeleted(true);
    setTimeout(() => setDeleted(false), 1800);
  };

  return (
    <View style={styles.screen}>
      <GreenHeader title="Notes" onBack={() => router.back()} />
      <View style={styles.body}>
        <ScrollView contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
          {notes.length === 0 ? (
            <EmptyState text="No notes yet" />
          ) : (
            notes.map((n) => (
              <NoteCard
                key={n.id}
                note={n}
                onEdit={() => router.push({ pathname: '/note-details', params: { id: n.id } })}
                onDelete={() => setDeleteId(n.id)}
              />
            ))
          )}
        </ScrollView>
      </View>

      <ConfirmModal
        visible={!!deleteId}
        title="Delete this note?"
        message="This action cannot be undone."
        onCancel={() => setDeleteId(null)}
        onConfirm={confirmDelete}
      />
      <SuccessModal
        visible={deleted}
        message={'Your Note has been Deleted\nSuccessfully'}
        onClose={() => setDeleted(false)}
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
