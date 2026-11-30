// Single switch for the whole app.
// true  -> services return data from src/data/mock.js (after a fake network delay)
// false -> services call the real backend through http.js
// When the backend is ready you change THIS ONE LINE (and BASE_URL). No screen changes.
export const USE_MOCK = true;
export const BASE_URL = 'https://api.example.com/v1'; // TODO: replace with your real API URL
