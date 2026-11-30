import React, { createContext, useContext, useState } from 'react';
import { TODAY } from '../data/mock';

const NotesContext = createContext(null);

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

const nowTime = () =>
  new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

export function NotesProvider({ children }) {
  const [notes, setNotes] = useState(SEED);

  const addNote = ({ title, body, date, attachment }) => {
    const note = {
      id: 'n' + Date.now(),
      title: title?.trim() || 'Untitled note',
      body,
      date: date || TODAY,
      time: nowTime(),
      attachment: attachment || null,
      createdBy: 'Dr. Rasha',
    };
    setNotes((prev) => [note, ...prev]);
    return note;
  };

  const updateNote = (id, values) =>
    setNotes((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, ...values, title: values.title?.trim() || 'Untitled note' } : n
      )
    );

  const deleteNote = (id) => setNotes((prev) => prev.filter((n) => n.id !== id));

  return (
    <NotesContext.Provider value={{ notes, addNote, updateNote, deleteNote }}>
      {children}
    </NotesContext.Provider>
  );
}

export const useNotes = () => useContext(NotesContext);
