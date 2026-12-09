import { USE_MOCK } from './config';
import { http } from './http';

const wait = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

// the logged-in doctor (mock)
let profile = {
  id: 'd1',
  name: 'Dr. Rasha Hassan',
  specialty: 'Dentist',
  phone: '01001234567',
  email: 'rasha.hassan@example.com',
  clinicName: 'CareConnect Clinic',
};

// GET /me
export async function getProfile() {
  if (USE_MOCK) {
    await wait();
    return { ...profile };
  }
  return http('/me');
}

// PUT /me   body { name, specialty, phone, email, clinicName }
export async function updateProfile(patch) {
  if (USE_MOCK) {
    await wait(600);
    profile = { ...profile, ...patch };
    return { ...profile };
  }
  return http('/me', { method: 'PUT', body: patch });
}
