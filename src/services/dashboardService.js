import { USE_MOCK } from './config';
import { http } from './http';
import { toYMD } from '../utils/date';

const wait = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

// range: 'today' | 'week' | 'month'. The API returns RAW COUNTS only;
// percentages, arrows and "vs last month" text are computed by the app (utils/stats.js).
//
// MOCK numbers are consistent with each other on purpose:
//   overview.totalVisits  = trends.totalVisits       overview.followUps = trends.followUps
//   overview.newPatients  = summary.newPatients      chart points add up to totalVisits
const MOCK = {
  today: { visits: 8, prevVisits: 6, newVisits: 3, prevNewVisits: 2, followUps: 5, prevFollowUps: 4, newPatients: 3, existingPatients: 5, investigations: 6 },
  week: { visits: 31, prevVisits: 27, newVisits: 9, prevNewVisits: 8, followUps: 22, prevFollowUps: 19, newPatients: 9, existingPatients: 18, investigations: 18 },
  month: { visits: 76, prevVisits: 64, newVisits: 28, prevNewVisits: 25, followUps: 48, prevFollowUps: 39, newPatients: 14, existingPatients: 28, investigations: 64 },
};

// Spreads `total` over `n` points with a stable, uneven shape; the points always add up to `total`.
function distribute(total, n, seed) {
  const w = Array.from({ length: n }, (_, i) => 1 + ((seed * 7 + i * 13 + i * i * 3) % 5));
  const sum = w.reduce((a, b) => a + b, 0);
  const raw = w.map((x) => (total * x) / sum);
  const out = raw.map(Math.floor);
  let rest = total - out.reduce((a, b) => a + b, 0);
  raw
    .map((r, i) => [r - Math.floor(r), i])
    .sort((a, b) => b[0] - a[0])
    .forEach(([, i]) => {
      if (rest > 0) {
        out[i] += 1;
        rest -= 1;
      }
    });
  return out;
}

// GET /dashboard/overview?range=month
export async function getOverview(range) {
  if (USE_MOCK) {
    await wait();
    const m = MOCK[range];
    return { range, totalVisits: m.visits, newPatients: m.newPatients, followUps: m.followUps, totalInvestigations: m.investigations };
  }
  return http(`/dashboard/overview?range=${range}`);
}

// GET /dashboard/patients-summary?range=month
export async function getPatientsSummary(range) {
  if (USE_MOCK) {
    await wait();
    const m = MOCK[range];
    return { range, totalPatients: m.newPatients + m.existingPatients, newPatients: m.newPatients, existingPatients: m.existingPatients };
  }
  return http(`/dashboard/patients-summary?range=${range}`);
}

// GET /dashboard/visit-trends?range=month
//   -> totals for this period and the previous one, plus the chart points.
//   granularity: 'hour' (today) | 'day' (week, month);  points: [{ at: ISO, value }]
export async function getVisitTrends(range) {
  if (USE_MOCK) {
    await wait();
    const m = MOCK[range];
    const now = new Date();
    const n = range === 'today' ? 8 : range === 'week' ? 7 : 30;
    const values = distribute(m.visits, n, range.length);
    const points = values.map((value, i) => {
      const at =
        range === 'today'
          ? new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9 + i).toISOString()
          : toYMD(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (n - 1 - i)));
      return { at, value };
    });
    return {
      range,
      granularity: range === 'today' ? 'hour' : 'day',
      totalVisits: m.visits, previousTotalVisits: m.prevVisits,
      newVisits: m.newVisits, previousNewVisits: m.prevNewVisits,
      followUps: m.followUps, previousFollowUps: m.prevFollowUps,
      points,
    };
  }
  return http(`/dashboard/visit-trends?range=${range}`);
}
