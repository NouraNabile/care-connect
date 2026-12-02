import { USE_MOCK } from './config';
import { http } from './http';
import { LINK_FILES } from '../data/mock';

const wait = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));
const HOUR = 60 * 60 * 1000;
const iso = (ms) => new Date(ms).toISOString();
const rand4 = () => Math.random().toString(36).slice(2, 6).toUpperCase();
const makeId = () => `INV-${rand4()}-${rand4()}`;
const LINK_LIFETIME = 48 * HOUR; // links are valid for 2 days

// ---------------------------------------------------------------------------
// MOCK "DATABASE" (in memory, resets when the app reloads).
// It plays the backend's role so every link state can be tested NOW:
//   INV-8X7K-PL2M  active, patient has not uploaded anything yet
//   INV-3F9Q-ZT4N  active, patient uploaded 2 files
//   INV-2D5C-LM8R  expired (expiresAt is in the past)
// ---------------------------------------------------------------------------
const now = Date.now();
const store = {
  'INV-8X7K-PL2M': {
    id: 'INV-8X7K-PL2M', patientId: '1', status: 'active',
    createdAt: iso(now - 2 * HOUR), expiresAt: iso(now + 46 * HOUR),
    channel: 'whatsapp', phone: '0100 123 4567', email: null,
    note: 'Please upload your latest x-ray and lab results.', files: [],
  },
  'INV-3F9Q-ZT4N': {
    id: 'INV-3F9Q-ZT4N', patientId: '1', status: 'active',
    createdAt: iso(now - 26 * HOUR), expiresAt: iso(now + 22 * HOUR),
    channel: 'whatsapp', phone: '0100 123 4567', email: null,
    note: 'Please upload your latest x-ray and lab results.', files: LINK_FILES,
  },
  'INV-2D5C-LM8R': {
    id: 'INV-2D5C-LM8R', patientId: '1', status: 'active',
    createdAt: iso(now - 120 * HOUR), expiresAt: iso(now - 72 * HOUR),
    channel: 'sms', phone: '0100 123 4567', email: null, note: '', files: [],
  },
};

// What the API returns: stored link + computed `status` and the patient-facing `url`.
// In a real backend the SERVER computes 'expired' - the app never trusts its own clock for it.
function view(link) {
  const expired = link.status === 'active' && new Date(link.expiresAt).getTime() <= Date.now();
  return {
    ...link,
    status: expired ? 'expired' : link.status, // 'active' | 'expired' | 'cancelled'
    url: `https://careconnect.example/upload/${link.id}`,
  };
}

function create(patientId, { channel, phone, email, note }) {
  if ((channel === 'whatsapp' || channel === 'sms') && !phone) throw new Error('Patient has no phone number');
  if (channel === 'email' && !email) throw new Error('Patient has no email');
  const t = Date.now();
  const link = {
    id: makeId(), patientId, status: 'active',
    createdAt: iso(t), expiresAt: iso(t + LINK_LIFETIME),
    channel, phone: phone || null, email: email || null, note: note || '', files: [],
  };
  store[link.id] = link;
  return link;
}

// GET /investigation-links/:id
export async function getLink(id) {
  if (USE_MOCK) {
    await wait(400);
    if (!store[id]) throw new Error('Link not found');
    return view(store[id]);
  }
  return http(`/investigation-links/${id}`);
}

// GET /patients/:id/investigation-links  (newest first)
export async function getPatientLinks(patientId) {
  if (USE_MOCK) {
    await wait(300);
    return Object.values(store)
      .filter((l) => l.patientId === patientId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(view);
  }
  return http(`/patients/${patientId}/investigation-links`);
}

// POST /patients/:id/investigation-links   body: { channel, phone, email, note }
// The BACKEND decides id / createdAt / expiresAt - the app never invents them.
export async function sendLink(patientId, payload) {
  if (USE_MOCK) {
    await wait(800);
    return view(create(patientId, payload));
  }
  return http(`/patients/${patientId}/investigation-links`, { method: 'POST', body: payload });
}

// POST /investigation-links/:id/resend
// Decision: "resend" = issue a NEW link with a fresh 48h period, same channel and note.
// The old link is cancelled so only one link is valid at a time.
export async function resendLink(id) {
  if (USE_MOCK) {
    await wait(800);
    const old = store[id];
    if (!old) throw new Error('Link not found');
    const next = create(old.patientId, old);
    if (view(old).status === 'active') old.status = 'cancelled';
    return view(next);
  }
  return http(`/investigation-links/${id}/resend`, { method: 'POST' });
}

// POST /investigation-links/:id/cancel
export async function cancelLink(id) {
  if (USE_MOCK) {
    await wait(500);
    if (!store[id]) throw new Error('Link not found');
    store[id].status = 'cancelled';
    return view(store[id]);
  }
  return http(`/investigation-links/${id}/cancel`, { method: 'POST' });
}

// POST /investigation-links/:id/remind  (re-sends the same link as a reminder message)
export async function remindLink(id) {
  if (USE_MOCK) {
    await wait(500);
    return { sent: true };
  }
  return http(`/investigation-links/${id}/remind`, { method: 'POST' });
}
