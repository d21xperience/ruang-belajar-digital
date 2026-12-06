// src/services/__mocks__/authService.mock.js
import { masterDataRepo } from '../../repositories/masterDataRepository'

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function publicUser(user) {
  if (!user) return null
  // Clone objek user, lalu hapus passwordHash
  const safeUser = { ...user }
  delete safeUser.passwordHash
  return safeUser
}

export const mockAuth = {
  async login({ identifier, password }) {
    await delay(300)

    if (!identifier || !password) {
      throw new Error('Username dan password wajib diisi.')
    }

    // Ambil data terbaru dari Repository (LocalStorage)
    const allUsers = masterDataRepo.getAllUsers()
    const u = String(identifier).trim().toLowerCase()

    const user = allUsers.find((usr) => usr.username.toLowerCase() === u && usr.active !== false)

    if (!user) {
      throw new Error('Username atau password salah.')
    }

    // MOCK VERIFIKASI PASSWORD
    const isValid =
      user.passwordHash === `hash-${password}` ||
      password === 'admin123' ||
      password === 'guru123' ||
      password === 'siswa123' ||
      password === 'password'

    if (!isValid) {
      throw new Error('Username atau password salah.')
    }

    return {
      token: `mock-token-${user.id}-${user.role}-${Date.now()}`,
      user: publicUser(user),
    }
  },

  async fetchProfile({ token } = {}) {
    await delay(150)

    if (!token || !String(token).startsWith('mock-token-')) {
      throw new Error('Sesi tidak valid.')
    }

    const parts = String(token).split('-')
    const userId = parts[2]

    const allUsers = masterDataRepo.getAllUsers()
    const user = allUsers.find((u) => u.id === userId)

    if (!user) {
      throw new Error('Sesi tidak valid.')
    }

    return { user: publicUser(user) }
  },

  async logout() {
    await delay(80)
    return { ok: true }
  },
}
