import { Tabs, router } from 'expo-router';
import BottomNav from '../../components/BottomNav';

// The four main screens share ONE bottom bar. Because they live in this (tabs) group the bar
// shows only on them (not on Patient, Patient File, viewers...), stays in place while you switch,
// and every tab keeps its own state (scroll position, search text) while you are on another tab.
// "(tabs)" is invisible in URLs: the screens are still /dashboard /schedule /patients /calendar.
export default function TabsLayout() {
  return (
    <Tabs
      backBehavior="history"
      screenOptions={{ headerShown: false }}
      // our own bar (BottomNav) instead of the default one; route name === BottomNav key
      tabBar={({ state }) => (
        <BottomNav
          active={state.routes[state.index].name}
          onPress={(key) => router.push(`/${key}`)}
        />
      )}
    >
      {/* the order here is the order of the tabs; the first one is the initial tab */}
      <Tabs.Screen name="dashboard" />
      <Tabs.Screen name="schedule" />
      <Tabs.Screen name="patients" />
      <Tabs.Screen name="calendar" />
    </Tabs>
  );
}
