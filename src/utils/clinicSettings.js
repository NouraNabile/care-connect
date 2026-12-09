// Logic of the Clinic Settings screen (pure, so it can be tested without React).

// getDay() numbers: 0 = Sunday ... 6 = Saturday. The week is listed starting Saturday (Egypt).
export const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5];
export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const SLOT_OPTIONS = [15, 30, 45, 60];

export const toMin = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
export const fromMin = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

// -> { days?, hours?, slot?, breaks: { [index]: message } }   (no keys = valid)
export function validateSettings(s) {
  const e = { breaks: {} };
  if (!s.workingDays.length) e.days = 'Select at least one working day';

  const open = toMin(s.hours.start);
  const close = toMin(s.hours.end);
  if (close <= open) e.hours = 'Closing time must be after opening time';
  if (!SLOT_OPTIONS.includes(s.slotMinutes)) e.slot = 'Choose an appointment length';

  const order = s.breaks.map((b, i) => [toMin(b.start), i]).sort((a, b) => a[0] - b[0]);
  let prevEnd = -1;
  order.forEach(([start, i]) => {
    const b = s.breaks[i];
    const end = toMin(b.end);
    if (!b.label.trim()) e.breaks[i] = 'Give the break a name';
    else if (end <= start) e.breaks[i] = 'The break must end after it starts';
    else if (start < open || end > close) e.breaks[i] = 'The break must be inside working hours';
    else if (start < prevEnd) e.breaks[i] = 'This break overlaps another one';
    prevEnd = Math.max(prevEnd, end);
  });

  const ok = !e.days && !e.hours && !e.slot && Object.keys(e.breaks).length === 0;
  return ok ? {} : e;
}
