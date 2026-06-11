import { request } from '../services/api';

export const settingsApi = {
  getSettings: () => request('/settings'),

  updateSettings: (settingsData) =>
    request('/settings', {
      method: 'PUT',
      body: JSON.stringify(settingsData),
    }),

  createFinanceMpin: (mpinData) =>
    request('/settings/finance-mpin', {
      method: 'POST',
      body: JSON.stringify(mpinData),
    }),

  verifyFinanceMpin: (mpinData) =>
    request('/settings/finance-mpin/verify', {
      method: 'POST',
      body: JSON.stringify(mpinData),
    }),

  getBackupData: () => request('/settings/backup'),

  getPrivacySecurity: () => request('/settings/privacy-security'),

  getAboutApp: () => request('/settings/about'),
};
