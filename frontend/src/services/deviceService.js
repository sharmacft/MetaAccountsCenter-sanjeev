import { apiDelete, apiGet, apiPost } from './api'

export const deviceService = {
  list(params = {}) {
    const query = new URLSearchParams()
    if (params.page) query.set('page', String(params.page))
    if (params.limit) query.set('limit', String(params.limit))
    const suffix = query.toString() ? `?${query.toString()}` : ''
    return apiGet(`/devices${suffix}`)
  },
  remove(id) {
    return apiDelete(`/devices/${id}`)
  },
  logoutAll() {
    return apiPost('/devices/logout-all', {})
  },
}
