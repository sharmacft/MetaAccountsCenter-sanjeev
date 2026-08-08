import { apiDelete, apiGet, apiPost } from './api'

export const accountsService = {
  list() {
    return apiGet('/accounts')
  },
  create(payload) {
    return apiPost('/accounts', payload)
  },
  remove(id) {
    return apiDelete(`/accounts/${id}`)
  },
}
