import { USE_MOCK } from './config';
import { http } from './http';
import { HISTORY, INVESTIGATIONS } from '../data/mock';

// Fake latency so loading states are visible and tested BEFORE the backend exists.
const wait = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

// GET /patients/:id/history  ->  [{ id, type, title, value, date }]
export async function getHistory(patientId) {
  if (USE_MOCK) {
    await wait();
    return HISTORY;
  }
  return http(`/patients/${patientId}/history`);
}

// GET /patients/:id/investigations  ->  { rays: [...], labs: [...] }
export async function getInvestigations(patientId) {
  if (USE_MOCK) {
    await wait();
    return INVESTIGATIONS;
  }
  return http(`/patients/${patientId}/investigations`);
}

// POST /patients/:id/investigation-links
// The BACKEND decides id / createdAt / expiresAt - the app never invents them.
// (The mock below plays the backend's role, with a 48h expiry like the design.)
export async function sendInvestigationLink(patientId, { channel, phone, note }) {
  if (USE_MOCK) {
    await wait(800);
    const now = Date.now();
    return {
      id: 'INV-8X7K-PL2M',
      status: 'active', // 'active' | 'expired' | 'cancelled'
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + 48 * 60 * 60 * 1000).toISOString(),
      channel,
      phone,
      note: note || '',
    };
  }
  return http(`/patients/${patientId}/investigation-links`, {
    method: 'POST',
    body: { channel, phone, note },
  });
}
