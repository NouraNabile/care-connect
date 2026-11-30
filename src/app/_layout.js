import { Stack } from 'expo-router';
import { NotesProvider } from '../context/NotesContext';
import { VisitsProvider } from '../context/VisitsContext';

export default function RootLayout() {
  return (
    <VisitsProvider>
      <NotesProvider>
        <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
      </NotesProvider>
    </VisitsProvider>
  );
}
