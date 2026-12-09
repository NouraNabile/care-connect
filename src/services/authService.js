import { USE_MOCK } from './config';
import { http } from './http';

// POST /auth/logout
// TODO (integration phase): also delete the stored tokens (expo-secure-store) here, and the push token.
export async function logout() {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { ok: true };
  }
  return http('/auth/logout', { method: 'POST' });
}
