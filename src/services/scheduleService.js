import { USE_MOCK } from './config';
import { http } from './http';
import { busyVisits, findPatient } from '../data/mockDb';

const wait = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

// GET /appointments?date=2026-05-31
//   -> [{ id, patientId, name, age, gender, start, status, visitType }]     (sorted by start)
// status: 'scheduled' | 'in_session' | 'completed' | 'no_show'    gender: 'male' | 'female'
// start is ISO. Names for the badges ("Waiting", "In Session"), the 09:15 AM text and the avatar
// are all produced by the UI.
export async function getAppointments(date) {
  if (USE_MOCK) {
    await wait();
    return busyVisits(date)
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
      .map((v) => {
        const p = findPatient(v.patientId) || {};
        return {
          id: v.id, patientId: v.patientId, name: p.name || 'Unknown', age: p.age, gender: p.gender,
          start: v.startsAt, status: v.status, visitType: v.visitType,
        };
      });
  }
  return http(`/appointments?date=${date}`);
}
