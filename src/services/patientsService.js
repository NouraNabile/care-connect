import { USE_MOCK } from './config';
import { http } from './http';
import { PATIENTS } from '../data/mock';

const wait = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

// GET /patients?search=ali&limit=5
// Used by the Patient File name autocomplete. Matches the name or the phone number.
export async function searchPatients(query, limit = 5) {
  if (USE_MOCK) {
    await wait();
    const q = query.trim().toLowerCase();
    return PATIENTS.filter((p) => p.name.toLowerCase().includes(q) || p.phone.includes(q)).slice(0, limit);
  }
  return http(`/patients?search=${encodeURIComponent(query)}&limit=${limit}`);
}
