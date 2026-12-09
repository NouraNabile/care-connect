import { COLORS } from '../constants/theme';

// How each notification type looks (icon + colours in the list).
export const NOTIFICATION_STYLE = {
  files_uploaded: { icon: 'cloud-upload-outline', bg: COLORS.completedLight, fg: COLORS.completed },
  link_expiring: { icon: 'time-outline', bg: COLORS.orangeLight, fg: COLORS.orange },
  link_expired: { icon: 'alert-circle-outline', bg: '#FDE8E6', fg: COLORS.error },
  visit_reminder: { icon: 'alarm-outline', bg: '#EFE6F7', fg: '#6C3FA0' },
  visit_booked: { icon: 'calendar-outline', bg: '#E3EEFB', fg: '#1F5FA8' },
};
export const FALLBACK_STYLE = { icon: 'notifications-outline', bg: COLORS.greenLight, fg: COLORS.green };

// notification.target (raw, from the API) -> an Expo Router location, or null when there is nowhere to go.
export function routeFor(target) {
  switch (target?.type) {
    case 'investigation_link':
      return { pathname: '/investigation-link', params: { id: target.id } };
    case 'patient':
      return { pathname: '/patient', params: { id: target.id } };
    case 'calendar':
      return { pathname: '/calendar', params: { date: target.date } };
    default:
      return null;
  }
}
