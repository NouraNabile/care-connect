// ---------------------------------------------------------------------------
// MOCK SERVER STATE (in memory, resets on reload).
// All mock services read and write THIS, so the app behaves like it has a backend:
// a visit booked in Patient File shows up in Schedule, Calendar and Dashboard rows, the slot
// stops being offered by the picker, and cancelling frees it again.
// None of this file is used when USE_MOCK is false.
// ---------------------------------------------------------------------------
import { ALL_PATIENTS, APPOINTMENTS } from './mock';

// Clinic settings (the real app will edit these in a Settings screen). getDay(): Sun=0 ... Sat=6
export const CLINIC = {
  closedWeekdays: [5], // Friday
  hours: { start: '09:00', end: '17:00' },
  breaks: [{ id: 'lunch', label: 'Lunch Break', start: '13:00', end: '14:00' }],
  slotMinutes: 30,
};

const at = (dayOffset, hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + dayOffset, h, m).toISOString();
};
const plus = (iso, min) => new Date(new Date(iso).getTime() + min * 60000).toISOString();

// visit: { id, patientId, startsAt, endsAt, visitType, status }
//   visitType: 'Follow Up' | 'New Patient' | 'Procedure'
//   status:    'draft' | 'scheduled' | 'in_session' | 'completed' | 'no_show' | 'cancelled'
export const visits = [];
let nextId = 1;
export const newVisitId = () => `V-${nextId++}`;

(function seed() {
  // today: the six appointments of the Schedule mock
  const times = ['09:00', '09:15', '09:30', '10:00', '10:15', '10:30'];
  const mins = [15, 15, 30, 15, 15, 30];
  APPOINTMENTS.forEach((a, i) => {
    const startsAt = at(0, times[i]);
    visits.push({
      id: newVisitId(),
      patientId: a.patientId,
      startsAt,
      endsAt: plus(startsAt, mins[i]),
      visitType: a.visitType,
      status: a.status === 'In Session' ? 'in_session' : 'scheduled',
    });
  });
  // a few on the next days so the Calendar has something to browse
  [
    [1, '10:00', 30, '2', 'Follow Up'],
    [1, '11:00', 60, '4', 'Procedure'],
    [1, '14:30', 30, '7', 'Follow Up'],
    [2, '10:30', 30, '5', 'New Patient'],
    [-1, '09:30', 30, '3', 'Follow Up'],
  ].forEach(([d, t, m, pid, type]) => {
    const startsAt = at(d, t);
    visits.push({
      id: newVisitId(), patientId: pid, startsAt, endsAt: plus(startsAt, m), visitType: type,
      status: d < 0 ? 'completed' : 'scheduled',
    });
  });
})();

export const findPatient = (id) => ALL_PATIENTS.find((p) => p.id === String(id));

// local day of an ISO datetime -> 'YYYY-MM-DD'
export const ymdOf = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// Visits that occupy time on a day (drafts and cancelled visits do not).
export const busyVisits = (ymd) =>
  visits.filter((v) => v.startsAt && v.status !== 'cancelled' && v.status !== 'draft' && ymdOf(v.startsAt) === ymd);

export const overlaps = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && bStart < aEnd;
export const hhmmToMin = (s) => {
  const [h, m] = s.split(':').map(Number);
  return h * 60 + m;
};
