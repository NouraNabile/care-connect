// Pure helpers for the dashboard numbers. The API sends raw counts; the app computes percentages.

export const RANGES = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
];
export const rangeLabel = (r) => RANGES.find((x) => x.value === r)?.label || '';
export const COMPARE_LABEL = { today: 'vs yesterday', week: 'vs last week', month: 'vs last month' };

// How much `current` changed against `previous`.
//   -> { pct: 18, dir: 'up' }   pct is null when there is nothing to compare with (previous = 0)
export function changePercent(current, previous) {
  if (!previous) return { pct: null, dir: current > 0 ? 'up' : 'flat' };
  const pct = Math.round(((current - previous) / previous) * 100);
  return { pct: Math.abs(pct), dir: pct > 0 ? 'up' : pct < 0 ? 'down' : 'flat' };
}

// Whole-number percentages that always add up to exactly 100 (largest remainder method).
// [14, 28] -> [33, 67]
export function percentages(values) {
  const total = values.reduce((a, b) => a + b, 0);
  if (total === 0) return values.map(() => 0);
  const raw = values.map((v) => (v / total) * 100);
  const out = raw.map(Math.floor);
  let rest = 100 - out.reduce((a, b) => a + b, 0);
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

// Axis ticks that start at 0 and use round steps: niceTicks(52) -> [0, 20, 40, 60]
export function niceTicks(max, target = 4) {
  if (!max || max <= 0) return [0, 1];
  const rough = max / target;
  const mag = Math.pow(10, Math.floor(Math.log10(rough)));
  const norm = rough / mag;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * mag;
  const ticks = [];
  for (let v = 0; v <= Math.ceil(max / step) * step; v += step) ticks.push(v);
  return ticks;
}
