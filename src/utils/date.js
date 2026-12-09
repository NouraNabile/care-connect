export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// 22 May 2026
export const formatDate = (d) => `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`;

// '22 May 2026' -> Date
export const parseDate = (str) => {
  const [day, mon, year] = str.split(' ');
  const m = MONTHS.findIndex((x) => x.slice(0, 3) === mon);
  return new Date(Number(year), m, Number(day));
};

export const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// Date -> '10:30 AM'
export const formatTime = (d) =>
  d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }).replace(/\u202f/g, ' ');

// ISO string from the API -> '22 Aug 2026'
// New (API-shaped) data keeps ISO dates; formatting happens only at display time.
// Date-only strings ('2026-08-22') are parsed as LOCAL dates, so the day never shifts with the timezone.
const parseISO = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(iso);
};
export const formatISODate = (iso) => formatDate(parseISO(iso));

// Date -> '2026-08-22' (local day). This is the value sent to / received from the API for date-only fields.
export const toYMD = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// 1229 (KB) -> '1.2 MB', 320 -> '320 KB'
export const formatSize = (kb) => (kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);

// ISO string -> '10:30 AM'
export const formatISOTime = (iso) => formatTime(new Date(iso));

// ISO string -> '22 Aug 2026 · 10:30 AM'
export const formatISODateTime = (iso) => `${formatISODate(iso)} · ${formatISOTime(iso)}`;

// '2026-05-31' -> Date at local midnight
export const fromYMD = (ymd) => {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d);
};

// ISO datetime -> 'Just now' / '5 min ago' / '2 h ago' / 'Yesterday' / '3 days ago' / '22 Aug 2026'
export function timeAgo(iso, now = Date.now()) {
  const sec = (now - new Date(iso).getTime()) / 1000;
  if (sec < 60) return 'Just now';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} min ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h ago`;
  const days = Math.floor(h / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return formatISODate(iso);
}
