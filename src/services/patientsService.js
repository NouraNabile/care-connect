import { USE_MOCK } from './config';
import { http } from './http';
import { ALL_PATIENTS } from '../data/mock';

const wait = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

const SORTS = {
  lastVisitDesc: (a, b) => b.lastVisitAt.localeCompare(a.lastVisitAt), // default: most recent first
  lastVisitAsc: (a, b) => a.lastVisitAt.localeCompare(b.lastVisitAt),
  nameAsc: (a, b) => a.name.localeCompare(b.name),
};

const qs = (o) =>
  Object.entries(o)
    .filter(([, v]) => v !== null && v !== undefined && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');

// GET /patients?type=new&search=ali&sort=nameAsc&gender=female&cursor=12&limit=12
//   -> { items: [...], counts: { all, new, existing }, nextCursor }
// `counts` follow the search text and gender filter but NOT the selected tab, so the tab
// labels "All (42) | New (14) | Existing (28)" stay correct while you switch tabs.
export async function listPatients({ type = 'all', search = '', sort = 'lastVisitDesc', gender = 'all', cursor = null, limit = 12 } = {}) {
  if (USE_MOCK) {
    await wait();
    const q = search.trim().toLowerCase();
    const digits = q.replace(/\D/g, '');
    let rows = ALL_PATIENTS.filter(
      (p) => !q || p.name.toLowerCase().includes(q) || (digits && p.phone.includes(digits))
    ).filter((p) => gender === 'all' || p.gender === gender);

    const counts = {
      all: rows.length,
      new: rows.filter((p) => p.patientType === 'new').length,
      existing: rows.filter((p) => p.patientType === 'existing').length,
    };
    if (type !== 'all') rows = rows.filter((p) => p.patientType === type);
    rows = [...rows].sort(SORTS[sort] || SORTS.lastVisitDesc);

    const offset = Number(cursor) || 0;
    return {
      items: rows.slice(offset, offset + limit),
      counts,
      nextCursor: offset + limit < rows.length ? String(offset + limit) : null,
    };
  }
  return http(`/patients?${qs({ type, search, sort, gender, cursor, limit })}`);
}

// GET /patients/:id  -> one full patient record (raw values)
export async function getPatient(id) {
  if (USE_MOCK) {
    await wait();
    const p = ALL_PATIENTS.find((x) => x.id === String(id));
    if (!p) throw new Error('Patient not found');
    return p;
  }
  return http(`/patients/${id}`);
}

// GET /patients?search=ali&limit=5   (name autocomplete in Patient File; matches name or phone)
export async function searchPatients(query, limit = 5) {
  if (USE_MOCK) {
    await wait(300);
    const q = query.trim().toLowerCase();
    const digits = q.replace(/\D/g, '');
    return ALL_PATIENTS.filter(
      (p) => p.name.toLowerCase().includes(q) || (digits && p.phone.includes(digits))
    ).slice(0, limit);
  }
  return http(`/patients?${qs({ search: query, limit })}`);
}
