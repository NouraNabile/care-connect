import { BASE_URL } from './config';

// Thin wrapper over fetch used ONLY when USE_MOCK is false.
// Keeping it in one place means auth headers, JSON parsing and error handling
// are written once instead of in every screen.
export async function http(path, { method = 'GET', body, headers } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      // TODO: Authorization: `Bearer ${token}` once login is wired to the backend
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    // Screens catch this and show an error state / alert
    throw new Error(`Request failed (${res.status})`);
  }
  return res.json();
}
