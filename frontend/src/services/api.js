import axios from 'axios'
import { readStoredToken, clearStoredToken } from './authStorage'

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api'

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

let unauthorizedHandler = null

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

apiClient.interceptors.request.use((config) => {
  const token = readStoredToken()

  if (token) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status

    if (status === 401) {
      clearStoredToken()
      if (typeof unauthorizedHandler === 'function') {
        unauthorizedHandler(error)
      }
    }

    return Promise.reject({
      status,
      message:
        error?.response?.data?.message ||
        error?.message ||
        'Request failed.',
      errors: error?.response?.data?.errors || [],
      data: error?.response?.data || null,
    })
  },
)

export function unwrapApiResponse(response) {
  const payload = response?.data
  return payload?.data ?? payload
}

export async function apiGet(path, config) {
  return unwrapApiResponse(await apiClient.get(path, config))
}

export async function apiPost(path, data, config) {
  return unwrapApiResponse(await apiClient.post(path, data, config))
}

export async function apiPatch(path, data, config) {
  return unwrapApiResponse(await apiClient.patch(path, data, config))
}

export async function apiPut(path, data, config) {
  return unwrapApiResponse(await apiClient.put(path, data, config))
}

export async function apiDelete(path, config) {
  return unwrapApiResponse(await apiClient.delete(path, config))
}
