import { apiGet } from './api'

export const dashboardService = {
  getDashboard() {
    return apiGet('/dashboard')
  },
}
