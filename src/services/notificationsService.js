import { USE_MOCK } from './config';
import { http } from './http';

const wait = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));
const MIN = 60 * 1000;
const iso = (agoMs) => new Date(Date.now() - agoMs).toISOString();

// A notification:
//   { id, type, title, body, createdAt (ISO), read, target }
//   type:   'files_uploaded' | 'link_expiring' | 'link_expired' | 'visit_reminder' | 'visit_booked'
//   target: where tapping it goes - { type: 'investigation_link', id } | { type: 'patient', id } | { type: 'calendar', date: 'YYYY-MM-DD' }
// The app turns `target` into a screen (utils/notificationRoutes.js); the backend never sends app routes.
const tomorrow = new Date(Date.now() + 24 * 60 * MIN);
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const store = [
  { id: 'N-1', type: 'files_uploaded', title: 'Ali Mohamed uploaded files', body: '2 files were uploaded through the investigation link.', createdAt: iso(6 * MIN), read: false, target: { type: 'investigation_link', id: 'INV-3F9Q-ZT4N' } },
  { id: 'N-2', type: 'visit_reminder', title: 'Visit in 15 minutes', body: 'Sarah Ahmed - Follow Up at 09:15 AM.', createdAt: iso(40 * MIN), read: false, target: { type: 'patient', id: '2' } },
  { id: 'N-3', type: 'link_expiring', title: 'Link expires soon', body: 'The link sent to Ali Mohamed expires in 6 hours and nothing was uploaded yet.', createdAt: iso(3 * 60 * MIN), read: false, target: { type: 'investigation_link', id: 'INV-8X7K-PL2M' } },
  { id: 'N-4', type: 'visit_booked', title: 'New appointment booked', body: 'Hana Ali booked a Procedure tomorrow at 11:00 AM.', createdAt: iso(5 * 60 * MIN), read: true, target: { type: 'calendar', date: ymd(tomorrow) } },
  { id: 'N-5', type: 'link_expired', title: 'Link expired', body: 'The link sent to Ali Mohamed expired without any upload.', createdAt: iso(26 * 60 * MIN), read: true, target: { type: 'investigation_link', id: 'INV-2D5C-LM8R' } },
  { id: 'N-6', type: 'files_uploaded', title: 'Mohamed Adel uploaded files', body: '1 file was uploaded through the investigation link.', createdAt: iso(50 * 60 * MIN), read: true, target: { type: 'patient', id: '3' } },
  { id: 'N-7', type: 'visit_booked', title: 'New appointment booked', body: 'Mostafa Anwar booked a Follow Up on Saturday at 02:30 PM.', createdAt: iso(3 * 24 * 60 * MIN), read: true, target: { type: 'patient', id: '7' } },
  { id: 'N-8', type: 'link_expired', title: 'Link expired', body: 'The link sent to Sarah Ahmed expired.', createdAt: iso(5 * 24 * 60 * MIN), read: true, target: { type: 'patient', id: '2' } },
  { id: 'N-9', type: 'visit_reminder', title: 'Visit in 15 minutes', body: 'Omar Khaled - Follow Up at 10:30 AM.', createdAt: iso(6 * 24 * 60 * MIN), read: true, target: { type: 'patient', id: '8' } },
];
const unread = () => store.filter((n) => !n.read).length;

// GET /notifications?cursor=&limit=   -> { items (newest first), nextCursor, unreadCount }
export async function listNotifications({ cursor = null, limit = 6 } = {}) {
  if (USE_MOCK) {
    await wait();
    const sorted = [...store].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const offset = Number(cursor) || 0;
    return {
      items: sorted.slice(offset, offset + limit),
      nextCursor: offset + limit < sorted.length ? String(offset + limit) : null,
      unreadCount: unread(),
    };
  }
  return http(`/notifications?limit=${limit}${cursor ? `&cursor=${cursor}` : ''}`);
}

// GET /notifications/unread-count  -> number   (the badge on the bell)
export async function getUnreadCount() {
  if (USE_MOCK) {
    await wait(200);
    return unread();
  }
  const r = await http('/notifications/unread-count');
  return r.count;
}

// POST /notifications/:id/read
export async function markAsRead(id) {
  if (USE_MOCK) {
    const n = store.find((x) => x.id === id);
    if (n) n.read = true;
    return { ok: true };
  }
  return http(`/notifications/${id}/read`, { method: 'POST' });
}

// POST /notifications/read-all
export async function markAllAsRead() {
  if (USE_MOCK) {
    await wait(250);
    store.forEach((n) => (n.read = true));
    return { ok: true };
  }
  return http('/notifications/read-all', { method: 'POST' });
}
