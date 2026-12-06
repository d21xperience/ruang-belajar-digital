import { httpGet, httpPost } from './http'
import { USE_MOCK_AUTH } from '../config/app'
import { mockAuth } from './__mocks__/authService.mock'

// ⚠️ Kontrak di bawah adalah ASUMSI sampai kontrak final dilampirkan.
// Response yang diharapkan service (setelah envelope dibuka):
//   login        -> { token: string, user: { id, nama, role, ... } }
//   fetchProfile -> { user: { id, nama, role, ... } }

export const authService = {
  async login({ identifier, password }) {
    if (USE_MOCK_AUTH) {
      return mockAuth.login({ identifier, password })
    }

    const response = await httpPost('/auth/login', { identifier, password })
    // Envelope { data, message } → ekstrak data
    return response?.data ?? response
  },

  async fetchProfile() {
    if (USE_MOCK_AUTH) {
      const token = localStorage.getItem('rbd.auth.token')
      return mockAuth.fetchProfile({ token })
    }

    const response = await httpGet('/auth/profile')
    return response?.data ?? response
  },

  async logout() {
    if (USE_MOCK_AUTH) {
      return mockAuth.logout()
    }

    return httpPost('/auth/logout', {})
  },
}
