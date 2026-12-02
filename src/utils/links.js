import { COLORS } from '../constants/theme';

import { intlPhone } from './phone';
export { intlPhone };

// Everything the UI needs to know about each way of sending a link.
// `needs` says which patient contact the channel requires.
export const CHANNELS = {
  whatsapp: { label: 'WhatsApp', icon: 'logo-whatsapp', color: '#25D366', needs: 'phone' },
  sms: { label: 'SMS', icon: 'chatbubble-outline', color: COLORS.text, needs: 'phone' },
  email: { label: 'Email', icon: 'mail-outline', color: COLORS.text, needs: 'email' },
  copy: { label: 'Copy Link', icon: 'link-outline', color: COLORS.text, needs: null },
};

// Second line under the channel name: where the link actually went.
export function channelDestination(link) {
  if (link.channel === 'email') return link.email || '';
  if (link.channel === 'copy') return 'Link copied - share it with the patient';
  return link.phone ? intlPhone(link.phone) : '';
}
