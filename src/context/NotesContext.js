import { useSyncExternalStore } from 'react';
import { TODAY } from '../data/mock';

// Notes kept in a tiny module-level store (same reason and same API as VisitsContext.js):
// useNotes() -> { notes, addNote, updateNote, deleteNote }. Replaced by a notes service later.
const SEED = [
  {
    id: 'n1',
    title: 'Follow up',
    body: 'Patient advised to continue medication and come for follow up after 2 weeks.\n\nMaintain oral hygiene and avoid cold food.',
    date: '22 May 2026',
    time: '09:41 AM',
    attachment: { name: 'Advice.pdf', meta: 'PDF • 320 KB' },
    createdBy: 'Dr. Rasha',
  },
];

let notes = SEED;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const getNotes = () => notes;
const set = (next) => {
  notes = next; // always a new array
  emit();
};

const nowTime = () => new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

function addNote({ title, body, date, attachment }) {
  const note = {
    id: 'n' + Date.now(),
    title: title?.trim() || 'Untitled note',
    body,
    date: date || TODAY,
    time: nowTime(),
    attachment: attachment || null,
    createdBy: 'Dr. Rasha',
  };
  set([note, ...notes]);
  return note;
}

const updateNote = (id, values) =>
  set(notes.map((n) => (n.id === id ? { ...n, ...values, title: values.title?.trim() || 'Untitled note' } : n)));

const deleteNote = (id) => set(notes.filter((n) => n.id !== id));

// Kept so src/app/_layout.js does not have to change; it just renders its children now.
export function NotesProvider({ children }) {
  return children;
}

export function useNotes() {
  const list = useSyncExternalStore(subscribe, getNotes, getNotes);
  return { notes: list, addNote, updateNote, deleteNote };
}
