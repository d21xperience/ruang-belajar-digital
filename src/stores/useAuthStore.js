import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { authService } from '../services/authService'
import { isValidRole } from '../domain/auth'
import { AUTH_STORAGE_KEYS } from '../config/app'

function readStoredUser() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEYS.user)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem(AUTH_STORAGE_KEYS.token) || '')
  const user = ref(readStoredUser())

  const isAuthenticated = computed(() => Boolean(token.value && user.value))
  const role = computed(() => user.value?.role || null)
  const isAdmin = computed(() => role.value === 'admin')
  const isGuru = computed(() => role.value === 'guru')
  const isSiswa = computed(() => role.value === 'siswa')

  function persist() {
    if (token.value) {
      localStorage.setItem(AUTH_STORAGE_KEYS.token, token.value)
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEYS.token)
    }

    if (user.value) {
      localStorage.setItem(AUTH_STORAGE_KEYS.user, JSON.stringify(user.value))
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEYS.user)
    }
  }

  function setSession(nextToken, nextUser) {
    if (!isValidRole(nextUser?.role)) {
      throw new Error('Role pengguna tidak valid.')
    }
    token.value = nextToken
    user.value = nextUser
    persist()
  }

  function clearSession() {
    token.value = ''
    user.value = null
    persist()
  }

  async function login({ identifier, password, remember }) {
    try {
      const result = await authService.login({ identifier, password })
      setSession(result.token, result.user)
      // `remember` disimpan sebagai metadata untuk refresh policy backend nanti.
      if (remember) {
        localStorage.setItem('rbd.auth.remember', '1')
      }
      return { ok: true, user: result.user }
    } catch (err) {
      const message =
        err?.status === 401
          ? 'Username atau password salah.'
          : err?.message || 'Login gagal. Coba lagi.'
      return { ok: false, error: message }
    }
  }

  async function logout() {
    try {
      await authService.logout()
    } catch {
      // Kegagalan logout server tidak boleh menghalangi pembersihan sesi lokal
    }
    clearSession()
    localStorage.removeItem('rbd.auth.remember')
  }

  async function restore() {
    if (!token.value || user.value) return
    try {
      const profile = await authService.fetchProfile()
      setSession(token.value, profile.user)
    } catch {
      clearSession()
    }
  }

  return {
    token,
    user,
    isAuthenticated,
    role,
    isAdmin,
    isGuru,
    isSiswa,
    setSession,
    clearSession,
    login,
    logout,
    restore,
  }
})
