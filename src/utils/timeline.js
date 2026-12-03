import { formatTime } from './date';

// Pure logic of the Calendar day view (no React) so it can be tested on its own.
// Everything is in "minutes since midnight" of the selected day.

const hhmm = (s) => {
  const [h, m] = s.split(':').map(Number);
  return h * 60 + m;
};
const minutesOf = (iso) => {
  const d = new Date(iso);
  return d.getHours() * 60 + d.getMinutes();
};

// 90 -> '1 h 30 min', 30 -> '30 min', 60 -> '1 h'
export function durationLabel(min) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

// 570 -> '09:30 AM'
export const minuteLabel = (min) => formatTime(new Date(2000, 0, 1, Math.floor(min / 60), min % 60));

// minutes of a day -> ISO datetime (what Patient File / reschedule receive)
export const minuteToIso = (ymd, min) => {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d, Math.floor(min / 60), min % 60).toISOString();
};

// Turns the raw day from the API into ordered blocks that cover the whole working day:
//   { key, kind: 'appointment' | 'break' | 'free', startMin, endMin, minutes, appointment?, label? }
// Free blocks are the gaps between appointments and breaks. Anything outside the working hours is
// cut off, and overlapping events are pushed after the previous one instead of stacking.
export function buildTimeline({ workingHours, breaks, appointments }) {
  const open = hhmm(workingHours.start);
  const close = hhmm(workingHours.end);

  const events = [
    ...breaks.map((b) => ({ kind: 'break', key: `b-${b.id}`, label: b.label, startMin: hhmm(b.start), endMin: hhmm(b.end) })),
    ...appointments.map((a) => ({ kind: 'appointment', key: `a-${a.id}`, appointment: a, startMin: minutesOf(a.start), endMin: minutesOf(a.end) })),
  ].sort((x, y) => x.startMin - y.startMin || x.endMin - y.endMin);

  const items = [];
  let cursor = open;
  const free = (from, to) => {
    if (to > from) items.push({ kind: 'free', key: `f-${from}`, startMin: from, endMin: to, minutes: to - from });
  };

  events.forEach((e) => {
    const start = Math.max(e.startMin, cursor);
    const end = Math.min(e.endMin, close);
    if (end <= start) return; // outside working hours or fully covered by the previous event
    free(cursor, start);
    items.push({ ...e, startMin: start, endMin: end, minutes: end - start });
    cursor = end;
  });
  free(cursor, close);
  return items;
}

// Gives every block a position. Height follows the length (a 1 h block is taller than a 30 min one)
// with a minimum so short blocks stay readable.
export function layoutTimeline(items, { pxPerMin = 1.5, minHeight = 52, gap = 6 } = {}) {
  let top = 0;
  const out = items.map((it) => {
    const height = Math.max(minHeight, it.minutes * pxPerMin);
    const placed = { ...it, top, height };
    top += height + gap;
    return placed;
  });
  return { items: out, totalHeight: Math.max(top - gap, 0) };
}

// Where the "now" line goes (y inside the layout), or null when now is outside every block.
export function nowOffset(layout, nowMin) {
  const it = layout.items.find((x) => nowMin >= x.startMin && nowMin < x.endMin);
  if (!it) return null;
  return it.top + ((nowMin - it.startMin) / it.minutes) * it.height;
}
