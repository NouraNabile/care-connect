import { COLORS } from '../constants/theme';

// API status -> the text shown in the badge
export const STATUS_LABEL = {
  scheduled: 'Waiting',
  in_session: 'In Session',
  completed: 'Completed',
  no_show: 'No-show',
};

// Colours of a visit type on the Calendar (and its legend)
export const TYPE_STYLE = {
  'Follow Up': { bg: '#EFE6F7', fg: '#6C3FA0' },
  'New Patient': { bg: '#E3EEFB', fg: '#1F5FA8' },
  Procedure: { bg: '#FCE4EE', fg: '#B02A66' },
};
export const FREE_STYLE = { bg: COLORS.greenLight, fg: COLORS.green };
export const BREAK_STYLE = { bg: '#FBF3DD', fg: '#8A6A12' };

export const cap = (t = '') => t.charAt(0).toUpperCase() + t.slice(1);
