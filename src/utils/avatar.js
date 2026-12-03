// The avatar circle is DERIVED, never stored: initials from the name, colour from the patient id.
const PALETTE = ['#0B3D20', '#F28B30', '#8E44AD', '#D63384', '#1E9E5A', '#2E86C1'];

// 'Ali Mohamed' -> 'AM'
export const initialsOf = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('');

// Same id -> same colour on every screen.
export function avatarColor(id = '') {
  let h = 0;
  for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
}
