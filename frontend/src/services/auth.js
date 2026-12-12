import { api, getApiBaseUrl } from './api'

export async function fetchCurrentUser() {
  const { data } = await api.get('/me')
  return data
}

export function redirectToGoogleLogin() {
  window.location.href = `${getApiBaseUrl()}/auth/google`
}

export async function logoutUser() {
  const { data } = await api.post('/auth/logout')
  return data
}
