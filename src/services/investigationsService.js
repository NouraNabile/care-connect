import { USE_MOCK } from './config';
import { http } from './http';
import { HISTORY, INVESTIGATIONS, LINK_FILES } from '../data/mock';

// Fake latency so loading states are visible and tested BEFORE the backend exists.
const wait = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

// GET /patients/:id/history  ->  [{ id, type, title, value, valueKind? }]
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

// GET /files?ids=a,b  ->  files in the SAME order as `ids` (the viewer pager relies on this)
export async function getFilesByIds(ids) {
  if (USE_MOCK) {
    await wait(300);
    const all = [...INVESTIGATIONS.rays, ...INVESTIGATIONS.labs, ...LINK_FILES];
    return ids.map((id) => all.find((f) => f.id === id)).filter(Boolean);
  }
  return http(`/files?ids=${ids.join(',')}`);
}

// Download a file to the phone.
// TODO (integration phase): real download with expo-file-system + sharing.
export async function downloadFile(file) {
  if (USE_MOCK) {
    await wait(400);
    return { saved: true };
  }
  return http(`/files/${file.id}/download`);
}
