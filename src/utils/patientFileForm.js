import { normalizePhone, toE164 } from './phone';

// All the form logic of the Patient File screen, kept out of the component.

export const emptyForm = (startsAt = null) => ({
  startsAt, // ISO datetime of the visit, or null
  patient: { id: null, name: '', age: '', phone: '', gender: '', email: '' },
  history: {
    startVisitDate: null, // 'YYYY-MM-DD'
    medication: '',
    chronicDiseases: '', // "Ch.D"
    sensitivity: '',
    diagnosis: '',
    nextVisitDate: null, // 'YYYY-MM-DD'
    treatment: '', // "TTT"
  },
});

// Which API history item type fills which form field.
const HISTORY_KEYS = {
  startVisit: 'startVisitDate',
  medication: 'medication',
  chronic: 'chronicDiseases',
  sensitivity: 'sensitivity',
  diagnosis: 'diagnosis',
  nextVisit: 'nextVisitDate',
  treatment: 'treatment',
};

// GET /patients/:id/history  ->  form.history
export function historyToForm(items = []) {
  const h = { ...emptyForm().history };
  items.forEach((it) => {
    const key = HISTORY_KEYS[it.type];
    if (key) h[key] = it.value;
  });
  return h;
}

const TEXT_FIELDS = {
  medication: 'Medication is required',
  chronicDiseases: 'Ch.D is required',
  sensitivity: 'Sensitivity is required',
  diagnosis: 'Diagnosis is required',
  treatment: 'TTT is required',
};

// Returns { fieldName: 'message' }; an empty object means valid.
//   draft=true  -> only what is needed to SEND A LINK (who to send it to).
//   draft=false -> the full save: every field marked * in the design.
export function validate(form, { draft }) {
  const e = {};
  const p = form.patient;
  if (!p.name.trim()) e.name = 'Name is required';
  if (!normalizePhone(p.phone)) e.phone = 'Enter a valid mobile number (01XXXXXXXXX)';
  if (p.email && !/^\S+@\S+\.\S+$/.test(p.email.trim())) e.email = 'Enter a valid email';
  if (draft) return e;

  if (!form.startsAt) e.startsAt = 'Choose a date and time';
  const age = Number(p.age);
  if (!p.age || !Number.isInteger(age) || age < 0 || age > 120) e.age = 'Enter a valid age';
  if (!p.gender) e.gender = 'Select gender';

  const h = form.history;
  if (!h.startVisitDate) e.startVisitDate = 'Start visit date is required';
  if (!h.nextVisitDate) e.nextVisitDate = 'Next visit date is required';
  Object.entries(TEXT_FIELDS).forEach(([k, msg]) => {
    if (!h[k].trim()) e[k] = msg;
  });
  return e;
}

// The JSON the app sends to POST /visits (raw values; the backend never sees display formats).
export function toPayload(form, { draft, visitId }) {
  const p = form.patient;
  return {
    visitId: visitId || null,
    draft,
    startsAt: form.startsAt,
    patient: {
      id: p.id,
      name: p.name.trim(),
      age: p.age === '' ? null : Number(p.age),
      phone: toE164(p.phone),
      gender: p.gender || null,
      email: p.email.trim() || null,
    },
    history: { ...form.history },
  };
}
