import { Alert, Linking } from 'react-native';

// Accepts what a person types ('0100 123 4567', '+20 100 123 4567', '01001234567')
// and returns the Egyptian mobile number as 11 digits ('01001234567'), or null when invalid.
// Valid prefixes: 010, 011, 012, 015.
export function normalizePhone(input = '') {
  let d = String(input).replace(/\D/g, '');
  if (d.startsWith('0020')) d = '0' + d.slice(4);
  else if (d.startsWith('20') && d.length === 12) d = '0' + d.slice(2);
  return /^01[0125]\d{8}$/.test(d) ? d : null;
}

// '01001234567' -> '+201001234567'  (what the API stores)
export const toE164 = (input) => {
  const n = normalizePhone(input);
  return n ? `+20${n.slice(1)}` : null;
};

// '01001234567' -> '0100 123 4567'  (how the design shows a phone)
export function formatNationalPhone(input = '') {
  const n = normalizePhone(input);
  return n ? `${n.slice(0, 4)} ${n.slice(4, 7)} ${n.slice(7)}` : String(input);
}

// -> '+20 100 123 4567'  (how links show a phone)
export function intlPhone(input = '') {
  const n = normalizePhone(input);
  return n ? `+20 ${n.slice(1, 4)} ${n.slice(4, 7)} ${n.slice(7)}` : String(input);
}

// Opens the phone's dialer with the number filled in, on Android and iPhone.
// The doctor still presses the green call button - the OS never auto-dials.
export async function callNumber(phone) {
  const e164 = toE164(phone);
  if (!e164) {
    Alert.alert('No phone number', 'This patient has no valid phone number.');
    return;
  }
  try {
    await Linking.openURL(`tel:${e164}`);
  } catch (e) {
    // e.g. an iOS simulator or a tablet without calling
    Alert.alert('Cannot place a call', 'This device cannot make phone calls.');
  }
}
