import { USE_MOCK } from './config';
import { http } from './http';

const wait = (ms = 700) => new Promise((resolve) => setTimeout(resolve, ms));

// POST /visits   body = utils/patientFileForm.toPayload(...)
//   draft: true  -> saved so a link can be sent (only patient name + phone are required)
//   draft: false -> the final "Save" (every required field was validated by the app AND must be by the backend)
//   visitId      -> set when a draft already exists: the backend updates it instead of creating another
// A new patient (patient.id === null) is created by the backend in the same request.
// Returns { id, patientId, status: 'draft' | 'scheduled' }
let counter = 100;
export async function createVisit(payload) {
  if (USE_MOCK) {
    await wait();
    return {
      id: payload.visitId || `V-${++counter}`,
      patientId: payload.patient.id || String(900 + counter), // the backend would mint this id
      status: payload.draft ? 'draft' : 'scheduled',
    };
  }
  return http('/visits', { method: 'POST', body: payload });
}
