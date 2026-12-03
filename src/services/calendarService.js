import { USE_MOCK } from './config';
import { http } from './http';
import { CLINIC, busyVisits, findPatient } from '../data/mockDb';

const wait = (ms = 450) => new Promise((resolve) => setTimeout(resolve, ms));

// GET /calendar/day?date=2026-05-31
//   -> { date, closed, workingHours: { start, end }, breaks: [{ id, label, start, end }],
//        appointments: [{ id, patientId, name, age, gender, visitType, status, start, end }] }
// RAW facts only. The app works out the free gaps itself (utils/timeline.js), so the backend
// never has to send "Free" blocks.
export async function getDay(date) {
  if (USE_MOCK) {
    await wait();
    const [y, m, d] = date.split('-').map(Number);
    const closed = CLINIC.closedWeekdays.includes(new Date(y, m - 1, d).getDay());
    const appointments = closed
      ? []
      : busyVisits(date)
          .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
          .map((v) => {
            const p = findPatient(v.patientId) || {};
            return {
              id: v.id, patientId: v.patientId, name: p.name || 'Unknown', age: p.age, gender: p.gender,
              visitType: v.visitType, status: v.status, start: v.startsAt, end: v.endsAt,
            };
          });
    return { date, closed, workingHours: CLINIC.hours, breaks: CLINIC.breaks, appointments };
  }
  return http(`/calendar/day?date=${date}`);
}
