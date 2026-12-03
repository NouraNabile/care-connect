// Mock data - replace with your API responses.
export const PATIENT = {
  id: '1',
  name: 'Ali Mohamed',
  initials: 'AM',
  color: '#0B3D20',
  gender: 'Male',
  age: 28,
  mrn: '1023-4567',
  phone: '0100 123 4567',
  email: 'ali.mohamed@example.com',
  firstVisit: '22 Aug 2025',
  nextVisit: '29 Aug 2026',
  patientId: 'PT-000123',
};

export const TODAY = '31 May 2026';

export const APPOINTMENTS = [
  { id: '1', patientId: '1', visitType: 'Follow Up', time: '09:00 AM', initials: 'AM', name: 'Ali Mohamed', age: 28, gender: 'Male', status: 'In Session', color: '#0B3D20' },
  { id: '2', patientId: '2', visitType: 'New Patient', time: '09:15 AM', initials: 'SA', name: 'Sarah Ahmed', age: 28, gender: 'Female', status: 'Waiting', color: '#F28B30' },
  { id: '3', patientId: '3', visitType: 'Follow Up', time: '09:30 AM', initials: 'MA', name: 'Mohamed Adel', age: 40, gender: 'Male', status: 'Waiting', color: '#8E44AD' },
  { id: '4', patientId: '4', visitType: 'Follow Up', time: '10:00 AM', initials: 'HA', name: 'Hana Ali', age: 32, gender: 'Female', status: 'Waiting', color: '#D63384' },
  { id: '5', patientId: '7', visitType: 'Follow Up', time: '10:15 AM', initials: 'MA', name: 'Mostafa Anwar', age: 45, gender: 'Male', status: 'Waiting', color: '#1E9E5A' },
  { id: '6', patientId: '8', visitType: 'New Patient', time: '10:30 AM', initials: 'OK', name: 'Omar Khaled', age: 38, gender: 'Male', status: 'Waiting', color: '#1E9E5A' },
];

export const VISITS = [
  {
    id: '6', number: 6, date: '31 May 2026', time: '09:05 AM', endTime: '09:42 AM',
    status: 'In Session',
    chiefComplaint: 'Headache and dizziness',
    complaintDetails: 'Headache and dizziness since 2 days.',
    diagnosis: 'Hypertension',
    vitals: { bp: '130/85', hr: '78', temp: '36.7' },
    quickNote: 'Patient looks anxious. Will review after investigations.',
    followUp: '15 Jun 2026',
    investigations: ['Blood Test', 'Chest X-Ray'],
    treatment: ['Amlodipine 5mg (1 tab OD)', 'Paracetamol (SOS)'],
    doctorNotes: 'Advised to reduce salt intake and regular exercise.',
  },
  {
    id: '5', number: 5, date: '15 May 2026', time: '10:30 AM', endTime: '11:00 AM',
    status: 'Completed', chiefComplaint: 'High blood pressure readings', diagnosis: 'Hypertension',
    investigations: ['Blood Test'], treatment: ['Amlodipine 5mg (1 tab OD)'],
    followUp: '31 May 2026', doctorNotes: 'Monitor blood pressure daily.',
  },
  {
    id: '4', number: 4, date: '22 Apr 2026', time: '09:30 AM', endTime: '10:00 AM',
    status: 'Completed', chiefComplaint: 'Stomach pain', diagnosis: 'Gastritis',
    investigations: [], treatment: ['Omeprazole 20mg (1 cap OD)'],
    followUp: '15 May 2026', doctorNotes: 'Avoid spicy food.',
  },
  {
    id: '3', number: 3, date: '10 Mar 2026', time: '11:00 AM', endTime: '11:30 AM',
    status: 'Completed', chiefComplaint: 'Sneezing and runny nose', diagnosis: 'Allergic Rhinitis',
    investigations: [], treatment: ['Cetirizine 10mg (1 tab OD)'],
    followUp: '22 Apr 2026', doctorNotes: 'Avoid known allergens.',
  },
];

export const getVisit = (id) => VISITS.find((v) => v.id === id) || VISITS[0];

export const VISIT_TYPES = ['Follow Up', 'Consultation (New)'];

export const TIME_SLOTS = [
  { id: 's1', start: '09:00 AM', end: '09:30 AM' },
  { id: 's2', start: '09:30 AM', end: '10:00 AM' },
  { id: 's3', start: '10:30 AM', end: '11:00 AM' },
  { id: 's4', start: '11:00 AM', end: '11:30 AM' },
  { id: 's5', start: '02:00 PM', end: '02:30 PM' },
  { id: 's6', start: '03:30 PM', end: '04:00 PM' },
];

// ---------------------------------------------------------------------------
// Patient history + investigations.
// Shaped like a REAL API response: ISO dates, enum-like `type`, sizes in KB.
// The UI formats dates/sizes at display time (see utils/date.js).
// `title` is the label text exactly as it appears in the Figma design.
// ---------------------------------------------------------------------------
export const HISTORY = [
  { id: 'h1', type: 'startVisit', title: 'Start Visit Date', value: '2026-08-22', valueKind: 'date' },
  { id: 'h2', type: 'medication', title: 'medication', value: 'Pain reduced, slight swelling remains.' },
  { id: 'h3', type: 'chronic', title: 'Ch.D', value: 'Diabetes Mellitus (Type 2)' },
  { id: 'h4', type: 'sensitivity', title: 'Sensitivity', value: 'Penicillin' },
  { id: 'h5', type: 'diagnosis', title: 'Diagnosis', value: 'Dental Abscess - Follow up' },
  { id: 'h6', type: 'nextVisit', title: 'Next Visit Date', value: '2026-08-29', valueKind: 'date' },
  { id: 'h7', type: 'treatment', title: 'TTT', value: 'Continue Amoxicillin, Review after 2 weeks' },
];

// thumbnailUrl is null in the mock -> the UI shows a placeholder.
// With the real backend it will be a URL and <Image> renders it.
// Structured lab report. The design shows the PDF as a table, so the mock keeps
// the parsed rows here. With the real backend the viewer opens the actual PDF
// (see file-viewer.js); `report` exists ONLY so the design can be reviewed now.
export const CBC_REPORT = {
  title: 'CBC Report',
  patientName: 'Ali Mohamed',
  date: '2026-08-22',
  rows: [
    { test: 'WBC', result: '6.4', range: '4.0 - 11.0 x10^3/uL' },
    { test: 'RBC', result: '4.68', range: '4.20 - 5.80 x10^6/uL' },
    { test: 'Hemoglobin', result: '13.6', range: '13.0 - 17.0 g/dL' },
    { test: 'Hematocrit', result: '41.2', range: '39 - 50 %' },
    { test: 'MCV', result: '88.0', range: '80 - 100 fL' },
    { test: 'MCH', result: '29.1', range: '27 - 34 pg' },
    { test: 'MCHC', result: '32.2', range: '32 - 36 g/dL' },
    { test: 'Platelets', result: '245', range: '150 - 450 x10^3/uL' },
  ],
  comments: 'All values are within normal limits.',
};

export const INVESTIGATIONS = {
  rays: [
    { id: 'r1', name: 'Chest X-Ray', kind: 'image', format: 'JPG', sizeKb: 1229, uploadedBy: 'patient', uploadedAt: '2026-08-22T09:30:00Z', thumbnailUrl: null },
    { id: 'r2', name: 'Knee X-ray', kind: 'image', format: 'JPG', sizeKb: 890, uploadedBy: 'patient', uploadedAt: '2026-08-18T14:10:00Z', thumbnailUrl: null },
  ],
  labs: [
    { id: 'l1', name: 'CBC Report.pdf', kind: 'pdf', format: 'PDF', sizeKb: 320, uploadedBy: 'patient', uploadedAt: '2026-08-22T14:12:00Z', thumbnailUrl: null, report: CBC_REPORT },
    { id: 'l2', name: 'Liver Function', kind: 'pdf', format: 'PDF', sizeKb: 410, uploadedBy: 'patient', uploadedAt: '2026-08-20T09:35:00Z', thumbnailUrl: null },
  ],
};

// Files a patient uploaded through an investigation link.
// `category` is chosen by the PATIENT on the upload page ('rays' | 'labs').
export const LINK_FILES = [
  { id: 'f1', name: 'Periapical X-Ray.jpg', kind: 'image', format: 'JPG', sizeKb: 1126, category: 'rays', uploadedAt: '2026-08-22T09:40:00Z', thumbnailUrl: null },
  { id: 'f2', name: 'CBC Report.pdf', kind: 'pdf', format: 'PDF', sizeKb: 310, category: 'labs', uploadedAt: '2026-08-22T09:44:00Z', thumbnailUrl: null, report: CBC_REPORT },
];

// Patients (used by the Patient File autocomplete now, by Patient List later).
// phone is stored as digits only; the UI formats it. gender: 'male' | 'female'.
// patientType: 'new' | 'existing'.
export const PATIENTS = [
  { id: '1', name: 'Ali Mohamed', age: 28, gender: 'male', phone: '01001234567', email: 'ali.mohamed@example.com', patientType: 'new', lastVisitAt: '2026-05-22' },
  { id: '2', name: 'Sarah Ahmed', age: 28, gender: 'female', phone: '01112345678', email: 'sara.ahmed@example.com', patientType: 'existing', lastVisitAt: '2026-05-20' },
  { id: '3', name: 'Mohamed Adel', age: 40, gender: 'male', phone: '01223456789', email: null, patientType: 'new', lastVisitAt: '2026-05-18' },
  { id: '4', name: 'Hana Ali', age: 32, gender: 'female', phone: '01034567890', email: 'heba.ali@example.com', patientType: 'existing', lastVisitAt: '2026-05-17' },
  { id: '5', name: 'Yasmin Emad', age: 26, gender: 'female', phone: '01545678901', email: null, patientType: 'existing', lastVisitAt: '2026-05-15' },
  { id: '6', name: 'Omar Hassan', age: 45, gender: 'male', phone: '01056789012', email: null, patientType: 'existing', lastVisitAt: '2026-05-14' },
  { id: '7', name: 'Mostafa Anwar', age: 45, gender: 'male', phone: '01167890123', email: null, patientType: 'existing', lastVisitAt: '2026-05-12' },
  { id: '8', name: 'Omar Khaled', age: 38, gender: 'male', phone: '01278901234', email: null, patientType: 'existing', lastVisitAt: '2026-05-10' },
];

// ---------------------------------------------------------------------------
// 42 patients (14 new + 28 existing) so Patient List can be tested with search,
// tabs and paging. The first 8 are the hand-written ones above.
// ---------------------------------------------------------------------------
const FIRST = ['Ahmed','Mona','Khaled','Nour','Youssef','Salma','Karim','Laila','Hassan','Dina','Tarek','Rana','Mahmoud','Farida','Ibrahim','Aya','Walid','Mariam','Samir','Hagar','Adel','Reem','Hany','Jana','Fady','Noha','Sherif','Basma','Amr','Nada','Osama','Rawan','Ziad','Habiba'];
const LAST = ['Hassan','Mostafa','Ibrahim','Salem','Fathy','Nabil','Gamal','Saleh','Farouk','Zaki','Samy','Kamel','Lotfy','Hegazy','Ramadan','Mansour','Shawky','Abdallah','Fouad','Helmy','Naguib','Soliman','Badr','Tawfik','Yehia','Anwar','Metwally','Sabry','Darwish','Amin','Selim','Wahba','Ghoneim','Hamdy'];
const shift = (ymd, days) => {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
};
const generated = FIRST.map((f, i) => ({
  id: String(9 + i),
  name: `${f} ${LAST[i]}`,
  age: 20 + ((i * 7) % 45),
  gender: i % 2 === 0 ? 'male' : 'female',
  phone: '010' + String((1234567 + i * 7654321) % 100000000).padStart(8, '0'),
  email: null,
  patientType: i < 12 ? 'new' : 'existing',
  lastVisitAt: shift('2026-05-09', -i),
}));

// Full patient records as the API returns them (raw values; the UI formats them).
export const ALL_PATIENTS = [...PATIENTS, ...generated].map((p, i) => ({
  ...p,
  code: p.id === '1' ? 'PT-000123' : `PT-${String(100 + i).padStart(6, '0')}`,
  firstVisitAt: p.id === '1' ? '2025-08-22' : shift(p.lastVisitAt, -200),
  nextVisitAt: p.id === '1' ? '2026-08-29' : shift(p.lastVisitAt, 14),
}));
