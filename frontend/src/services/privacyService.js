import { apiGet, apiPatch } from './api'

export const privacyService = {
  getPrivacy() {
    return apiGet('/privacy')
  },
  updatePrivacy(payload) {
    return apiPatch('/privacy', payload)
  },
}
