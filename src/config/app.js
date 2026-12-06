// Flag terpusat untuk sumber data auth.
// Setelah backend siap, set VITE_USE_MOCK_AUTH=false di .env
export const USE_MOCK_AUTH = import.meta.env.VITE_USE_MOCK_AUTH !== 'false'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

export const AUTH_STORAGE_KEYS = {
  token: 'rbd.auth.token',
  user: 'rbd.auth.user',
}
