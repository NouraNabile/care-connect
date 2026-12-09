import { USE_MOCK } from './config';
import { http } from './http';
import { CLINIC, visits, hhmmToMin } from '../data/mockDb';

const wait = (ms = 450) => new Promise((resolve) => setTimeout(resolve, ms));
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

const read = () => ({
  workingDays: ALL_DAYS.filter((d) => !CLINIC.closedWeekdays.includes(d)), // 0 = Sunday ... 6 = Saturday
  hours: { ...CLINIC.hours }, // 'HH:mm'
  breaks: CLINIC.breaks.map((b) => ({ ...b })), // [{ id, label, start, end }]
  slotMinutes: CLINIC.slotMinutes,
});

// GET /clinic/settings
export async function getClinicSettings() {
  if (USE_MOCK) {
    await wait();
    return read();
  }
  return http('/clinic/settings');
}

// PUT /clinic/settings   body = the same shape
// The BACKEND refuses a change that would leave upcoming visits outside the new days/hours
// (error code 'CONFLICT'); the mock plays that role. Calendar and the slot picker read these settings.
export async function updateClinicSettings(s) {
  if (USE_MOCK) {
    await wait();
    const closed = ALL_DAYS.filter((d) => !s.workingDays.includes(d));
    const open = hhmmToMin(s.hours.start);
    const close = hhmmToMin(s.hours.end);
    const outside = visits.filter((v) => {
      if (!v.startsAt || ['cancelled', 'draft', 'completed', 'no_show'].includes(v.status)) return false;
      if (new Date(v.startsAt).getTime() <= Date.now()) return false;
      const a = new Date(v.startsAt);
      const b = new Date(v.endsAt);
      return closed.includes(a.getDay()) || a.getHours() * 60 + a.getMinutes() < open || b.getHours() * 60 + b.getMinutes() > close;
    });
    if (outside.length) {
      const e = new Error(`${outside.length} upcoming visit${outside.length === 1 ? '' : 's'} would fall outside these working days or hours. Reschedule ${outside.length === 1 ? 'it' : 'them'} first.`);
      e.code = 'CONFLICT';
      throw e;
    }
    CLINIC.closedWeekdays = closed;
    CLINIC.hours = { ...s.hours };
    CLINIC.breaks = s.breaks.map((b, i) => ({ id: b.id || `b${Date.now()}${i}`, label: b.label.trim(), start: b.start, end: b.end }));
    CLINIC.slotMinutes = s.slotMinutes;
    return read();
  }
  return http('/clinic/settings', { method: 'PUT', body: s });
}
