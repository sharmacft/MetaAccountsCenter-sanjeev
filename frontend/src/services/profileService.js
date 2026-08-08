import { apiGet, apiPatch, apiPost } from './api'

export const profileService = {
  getProfile() {
    return apiGet('/profile')
  },
  updateProfile(payload) {
    return apiPatch('/profile', payload)
  },
  updateProfilePicture(profilePicture) {
    return apiPost('/profile/picture', { profilePicture })
  },
}
