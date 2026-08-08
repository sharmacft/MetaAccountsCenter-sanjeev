import { apiDelete, apiGet, apiPost, apiPut } from './api'

export const securityService = {
  getSecurity() {
    return apiGet('/security')
  },
  getSessions() {
    return apiGet('/security/sessions')
  },
  updateSecurity(payload) {
    return apiPut('/security/2fa', payload)
  },
  changePassword(payload) {
    return apiPut('/security/password', payload)
  },
  logoutAllDevices() {
    return apiPost('/security/logout-all', {})
  },
  removeSession(id) {
    return apiDelete(`/security/sessions/${id}`)
  },
}
