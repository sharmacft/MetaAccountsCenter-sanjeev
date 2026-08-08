import { apiGet, apiPost } from './api'

export const authService = {
  login(payload) {
    return apiPost('/auth/login', payload)
  },
  register(payload) {
    return apiPost('/auth/register', payload)
  },
  forgotPassword(payload) {
    return apiPost('/auth/forgot-password', payload)
  },
  resetPassword(payload) {
    return apiPost('/auth/reset-password', payload)
  },
  logout() {
    return apiPost('/auth/logout', {})
  },
  me() {
    return apiGet('/auth/me')
  },
}
