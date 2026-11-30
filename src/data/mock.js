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
  firstVisit: '22 Aug 2025',
  nextVisit: '29 Aug 2026',
  patientId: 'PT-000123',
};

export const TODAY = '31 May 2026';

export const APPOINTMENTS = [
  { id: '1', time: '09:00 AM', initials: 'AM', name: 'Ali Mohamed', age: 28, gender: 'Male', status: 'In Session', color: '#0B3D20' },
  { id: '2', time: '09:15 AM', initials: 'SA', name: 'Sarah Ahmed', age: 28, gender: 'Female', status: 'Waiting', color: '#F28B30' },
  { id: '3', time: '09:30 AM', initials: 'MA', name: 'Mohamed Adel', age: 40, gender: 'Male', status: 'Waiting', color: '#8E44AD' },
  { id: '4', time: '10:00 AM', initials: 'HA', name: 'Hana Ali', age: 32, gender: 'Female', status: 'Waiting', color: '#D63384' },
  { id: '5', time: '10:15 AM', initials: 'MA', name: 'Mostafa Anwar', age: 45, gender: 'Male', status: 'Waiting', color: '#1E9E5A' },
  { id: '6', time: '10:30 AM', initials: 'OK', name: 'Omar Khaled', age: 38, gender: 'Male', status: 'Waiting', color: '#1E9E5A' },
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
