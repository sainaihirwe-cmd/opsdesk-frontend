import axios from 'axios'

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'
export const api = axios.create({ baseURL: API_URL, timeout: 15000 })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('opsdesk_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('opsdesk_token')
      localStorage.removeItem('opsdesk_user')
      window.dispatchEvent(new Event('opsdesk:unauthorized'))
    }
    return Promise.reject(error)
  }
)

export function dataFrom(response) {
  const data = response?.data
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.tickets)) return data.tickets
  if (Array.isArray(data?.users)) return data.users
  if (Array.isArray(data?.data)) return data.data
  return data
}

export function errorMessage(error) {
  const status = error?.response?.status
  if (!error.response) return 'Cannot reach the server. Check your connection and try again.'
  if (status === 400) return error.response.data?.message || 'Invalid request.'
  if (status === 401) return 'Your session has expired. Please sign in again.'
  if (status === 403) return 'You do not have permission to perform this action.'
  if (status === 404) return 'The requested resource was not found.'
  if (status === 409) return error.response.data?.message || 'This record conflicts with existing data.'
  if (status === 422) return error.response.data?.message || 'Please check the form and try again.'
  if (status >= 500) return 'The server is temporarily unavailable.'
  return error.response.data?.message || 'Something went wrong.'
}
