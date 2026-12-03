import { USE_MOCK } from './config';
import { http } from './http';
import { ALL_PATIENTS } from '../data/mock';
import { visits, newVisitId, findPatient, busyVisits, overlaps, ymdOf } from '../data/mockDb';
import { normalizePhone } from '../utils/phone';

const wait = (ms = 700) => new Promise((resolve) => setTimeout(resolve, ms));
const VISIT_MINUTES = 30;

// Error the screens can recognise: the chosen time was taken by someone else in the meantime.
function slotTaken() {
  const e = new Error('This time is no longer available. Please choose another one.');
  e.code = 'SLOT_TAKEN';
  return e;
}

function assertFree(startsAt, endsAt, ignoreId) {
  const s = new Date(startsAt).getTime();
  const e = new Date(endsAt).getTime();
  const clash = busyVisits(ymdOf(startsAt)).some(
    (v) => v.id !== ignoreId && overlaps(s, e, new Date(v.startsAt).getTime(), new Date(v.endsAt).getTime())
  );
  if (clash) throw slotTaken();
}

// POST /visits   body = utils/patientFileForm.toPayload(...)
//   draft: true  -> saved so a link can be sent (only patient name + phone are required)
//   draft: false -> the final "Save"
//   visitId      -> set when a draft already exists: the backend updates it instead of creating another
// A new patient (patient.id === null) is created by the backend in the same request.
// Returns { id, patientId, status: 'draft' | 'scheduled' }.  Rejects with code 'SLOT_TAKEN' on a clash.
export async function createVisit(payload) {
  if (USE_MOCK) {
    await wait();
    const { patient, history, startsAt, draft, visitId } = payload;

    // 1) the patient (create when new)
    let p = patient.id ? findPatient(patient.id) : null;
    if (!p) {
      const day = (startsAt ? ymdOf(startsAt) : ymdOf(new Date().toISOString()));
      p = {
        id: String(100 + ALL_PATIENTS.length),
        name: patient.name,
        age: patient.age,
        gender: patient.gender,
        phone: normalizePhone(patient.phone) || '',
        email: patient.email,
        patientType: 'new',
        lastVisitAt: day,
        code: `PT-${String(100 + ALL_PATIENTS.length).padStart(6, '0')}`,
        firstVisitAt: day,
        nextVisitAt: history?.nextVisitDate || day,
      };
      ALL_PATIENTS.push(p);
    }

    // 2) the visit
    const endsAt = startsAt ? new Date(new Date(startsAt).getTime() + VISIT_MINUTES * 60000).toISOString() : null;
    if (!draft) assertFree(startsAt, endsAt, visitId);
    let v = visitId ? visits.find((x) => x.id === visitId) : null;
    if (!v) {
      v = { id: newVisitId(), patientId: p.id };
      visits.push(v);
    }
    Object.assign(v, {
      patientId: p.id,
      startsAt: startsAt || null,
      endsAt,
      // The Patient File design has no "visit type" field, so it is derived here (the backend decides in the real app).
      visitType: p.patientType === 'new' ? 'New Patient' : 'Follow Up',
      status: draft ? 'draft' : 'scheduled',
    });
    if (!draft && startsAt) p.lastVisitAt = ymdOf(startsAt);
    return { id: v.id, patientId: p.id, status: v.status };
  }
  return http('/visits', { method: 'POST', body: payload });
}

// PATCH /visits/:id   body { startsAt }   (keeps the visit's length)
export async function rescheduleVisit(id, startsAt) {
  if (USE_MOCK) {
    await wait(600);
    const v = visits.find((x) => x.id === id);
    if (!v) throw new Error('Visit not found');
    const len = new Date(v.endsAt).getTime() - new Date(v.startsAt).getTime();
    const endsAt = new Date(new Date(startsAt).getTime() + len).toISOString();
    assertFree(startsAt, endsAt, id);
    v.startsAt = startsAt;
    v.endsAt = endsAt;
    return { id, status: v.status };
  }
  return http(`/visits/${id}`, { method: 'PATCH', body: { startsAt } });
}

// POST /visits/:id/cancel   - frees the time slot
export async function cancelVisit(id) {
  if (USE_MOCK) {
    await wait(500);
    const v = visits.find((x) => x.id === id);
    if (!v) throw new Error('Visit not found');
    v.status = 'cancelled';
    return { id, status: v.status };
  }
  return http(`/visits/${id}/cancel`, { method: 'POST' });
}

// POST /visits/:id/no-show
export async function markNoShow(id) {
  if (USE_MOCK) {
    await wait(500);
    const v = visits.find((x) => x.id === id);
    if (!v) throw new Error('Visit not found');
    v.status = 'no_show';
    return { id, status: v.status };
  }
  return http(`/visits/${id}/no-show`, { method: 'POST' });
}
