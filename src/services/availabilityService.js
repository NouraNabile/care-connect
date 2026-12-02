import { USE_MOCK } from './config';
import { http } from './http';

const wait = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));
const pad = (n) => String(n).padStart(2, '0');

// GET /availability?date=2026-05-31
//   -> { date, closed, slots: [{ start, end, status: 'free' | 'booked' }] }
// `closed` comes from the clinic's working-days settings (mock: Friday is closed).
// The UI shows only 'free' slots.
export async function getAvailability(date) {
  if (USE_MOCK) {
    await wait();
    const [y, m, d] = date.split('-').map(Number);
    if (new Date(y, m - 1, d).getDay() === 5) return { date, closed: true, slots: [] };

    // 30-minute slots 10:00 -> 17:00, lunch break 13:00-14:00 is not offered.
    // Which ones are "booked" is deterministic per day so the screen is stable while testing.
    const seed = y * 372 + m * 31 + d;
    const slots = [];
    for (let i = 0; i < 14; i++) {
      const startMin = 10 * 60 + i * 30;
      if (startMin >= 13 * 60 && startMin < 14 * 60) continue;
      const start = new Date(y, m - 1, d, Math.floor(startMin / 60), startMin % 60);
      const end = new Date(start.getTime() + 30 * 60 * 1000);
      if (start.getTime() < Date.now()) continue; // never offer the past
      slots.push({
        start: start.toISOString(),
        end: end.toISOString(),
        status: (seed + i) % 4 === 0 ? 'booked' : 'free',
      });
    }
    return { date, closed: false, slots };
  }
  return http(`/availability?date=${date}`);
}
