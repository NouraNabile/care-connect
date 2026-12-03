import { USE_MOCK } from './config';
import { http } from './http';
import { CLINIC, busyVisits, hhmmToMin, overlaps } from '../data/mockDb';

const wait = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

// GET /availability?date=2026-05-31
//   -> { date, closed, slots: [{ start, end, status: 'free' | 'booked' }] }
// `closed` comes from the clinic settings (working days). Slots skip the clinic's breaks and the
// past; 'booked' means another visit already uses that time. The UI shows only 'free' slots.
export async function getAvailability(date) {
  if (USE_MOCK) {
    await wait();
    const [y, m, d] = date.split('-').map(Number);
    if (CLINIC.closedWeekdays.includes(new Date(y, m - 1, d).getDay())) return { date, closed: true, slots: [] };

    const busy = busyVisits(date).map((v) => [new Date(v.startsAt).getTime(), new Date(v.endsAt).getTime()]);
    const slots = [];
    const first = hhmmToMin(CLINIC.hours.start);
    const last = hhmmToMin(CLINIC.hours.end);
    for (let min = first; min + CLINIC.slotMinutes <= last; min += CLINIC.slotMinutes) {
      if (CLINIC.breaks.some((b) => overlaps(min, min + CLINIC.slotMinutes, hhmmToMin(b.start), hhmmToMin(b.end)))) continue;
      const start = new Date(y, m - 1, d, Math.floor(min / 60), min % 60);
      const end = new Date(start.getTime() + CLINIC.slotMinutes * 60000);
      if (start.getTime() < Date.now()) continue; // never offer the past
      const taken = busy.some(([bs, be]) => overlaps(start.getTime(), end.getTime(), bs, be));
      slots.push({ start: start.toISOString(), end: end.toISOString(), status: taken ? 'booked' : 'free' });
    }
    return { date, closed: false, slots };
  }
  return http(`/availability?date=${date}`);
}
