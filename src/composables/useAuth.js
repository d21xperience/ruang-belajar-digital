// src/composables/useAuth.js
import { ref, computed } from 'vue'
import { authService } from '../services/authService'

const SESSION_KEY = 'ppkn-auth-v1'
const currentUser = ref(loadSession())

function loadSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (data.expiresAt && Date.now() > data.expiresAt) {
      clearSession()
      return null
    }
    return data
  } catch {
    return null
  }
}

function saveSession(user, remember) {
  const data = {
    id: user.id,
    username: user.username,
    nama: user.nama,
    role: user.role,
    loginAt: Date.now(),
    expiresAt: remember ? Date.now() + 7 * 24 * 60 * 60 * 1000 : null,
  }
  currentUser.value = data
  const target = remember ? localStorage : sessionStorage
  target.setItem(SESSION_KEY, JSON.stringify(data))
}

function clearSession() {
  currentUser.value = null
  try {
    sessionStorage.removeItem(SESSION_KEY)
    localStorage.removeItem(SESSION_KEY)
  } catch {
    /* noop */
  }
}

export function useAuth() {
  const isAuthenticated = computed(() => !!currentUser.value)
  const role = computed(() => currentUser.value?.role || null)
  const isAdmin = computed(() => role.value === 'admin')
  const isTeacher = computed(() => role.value === 'teacher' || role.value === 'guru')
  const isSiswa = computed(() => role.value === 'siswa')

  async function login(username, password, remember = false) {
    try {
      // Panggil service (saat ini menggunakan Mock)
      const result = await authService.login({ identifier: username, password })

      saveSession(result.user, remember)
      return { ok: true, user: result.user }
    } catch (err) {
      return {
        ok: false,
        error: err.message || 'Username atau password salah.',
      }
    }
  }

  function logout() {
    clearSession()
  }

  return {
    currentUser,
    isAuthenticated,
    role,
    isAdmin,
    isTeacher,
    isSiswa,
    login,
    logout,
  }
}

export default { useAuth }
