import { apiGet } from './api'

export const activityService = {
  list(params = {}) {
    const query = new URLSearchParams()
    if (params.page) query.set('page', String(params.page))
    if (params.limit) query.set('limit', String(params.limit))
    if (params.actionType) query.set('actionType', String(params.actionType))
    const suffix = query.toString() ? `?${query.toString()}` : ''
    return apiGet(`/activity${suffix}`)
  },
}
