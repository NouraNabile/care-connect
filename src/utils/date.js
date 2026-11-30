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
