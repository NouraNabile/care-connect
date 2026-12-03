import { useSyncExternalStore } from 'react';
import { VISITS } from '../data/mock';

// Visits kept in a tiny module-level store instead of a React Context.
// Same API as before (useVisits() -> { visits, addVisit }), but it works with or without a Provider,
// so a hot reload or a screen rendered outside the Provider can no longer give `null`.
// (This whole file is replaced by a visits service in the migration phase.)
let visits = VISITS;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const getVisits = () => visits;

export function addVisit({ date, start, end, type }) {
  const number = Math.max(...visits.map((v) => v.number)) + 1;
  const visit = {
    id: 'v' + Date.now(),
    number,
    date,
    time: start,
    endTime: end,
    status: 'Upcoming',
    visitType: type,
    reason: 'Regular follow up and review',
    chiefComplaint: '',
    diagnosis: '',
    investigations: [],
    treatment: [],
  };
  visits = [visit, ...visits]; // a NEW array, so subscribed screens re-render
  emit();
  return visit;
}

// Kept so src/app/_layout.js does not have to change; it just renders its children now.
export function VisitsProvider({ children }) {
  return children;
}

export function useVisits() {
  // the third argument is the server-side snapshot (needed if the web build is rendered statically)
  const list = useSyncExternalStore(subscribe, getVisits, getVisits);
  return { visits: list, addVisit };
}
