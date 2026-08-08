const STORAGE_KEY = 'meta_accounts_center_token'

export function getApiBaseUrl() {
  return import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api'
}

export function getToken() {
  return window.localStorage.getItem(STORAGE_KEY) || ''
}

export function setToken(token) {
  window.localStorage.setItem(STORAGE_KEY, token)
}

export function clearToken() {
  window.localStorage.removeItem(STORAGE_KEY)
}

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  })

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(payload?.message || 'Request failed.')
  }

  return payload
}

