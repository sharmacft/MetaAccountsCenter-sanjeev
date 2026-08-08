import { apiRequest } from '../helpers/api.js'

export const accountActions = {
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  forgotPassword: (payload) => apiRequest('/auth/forgot-password', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  me: () => apiRequest('/auth/me'),
  dashboard: () => apiRequest('/dashboard'),
  updateProfile: (payload) => apiRequest('/profile', { method: 'PATCH', body: JSON.stringify(payload) }),
  getProfile: () => apiRequest('/profile'),
  listAccounts: () => apiRequest('/connected-accounts'),
  connectAccount: (payload) => apiRequest('/connected-accounts', { method: 'POST', body: JSON.stringify(payload) }),
  removeAccount: (id) => apiRequest(`/connected-accounts/${id}`, { method: 'DELETE' }),
  getSecurity: () => apiRequest('/security'),
  updateSecurity: (payload) => apiRequest('/security', { method: 'PATCH', body: JSON.stringify(payload) }),
  changePassword: (payload) => apiRequest('/security/change-password', { method: 'POST', body: JSON.stringify(payload) }),
  logoutAllDevices: () => apiRequest('/security/logout-all', { method: 'POST' }),
  removeSession: (id) => apiRequest(`/security/sessions/${id}`, { method: 'DELETE' }),
  getPrivacy: () => apiRequest('/privacy'),
  updatePrivacy: (payload) => apiRequest('/privacy', { method: 'PATCH', body: JSON.stringify(payload) }),
  listActivity: () => apiRequest('/activity'),
  listDevices: () => apiRequest('/devices'),
  removeDevice: (id) => apiRequest(`/devices/${id}`, { method: 'DELETE' }),
}

