// src/domain/auth.js
// Pure JS — tidak mengimpor Vue, Pinia, Quasar, HTTP, atau DOM.

export const VALID_ROLES = ['admin', 'teacher', 'siswa']

export const ROLE_LABELS = {
  admin: 'Administrator',
  teacher: 'Guru',
  siswa: 'Siswa',
}

export const ROLE_HOME_ROUTES = {
  admin: '/admin-dashboard',
  teacher: '/guru-dashboard',
  siswa: '/siswa-dashboard',
}

export function isValidRole(role) {
  return VALID_ROLES.includes(role)
}

export function getRoleHomeRoute(role) {
  return ROLE_HOME_ROUTES[role] || '/'
}

export function getRoleLabel(role) {
  return ROLE_LABELS[role] || '-'
}

export function pickUserDisplayName(user) {
  if (!user) return ''
  const raw = user.nama || user.name || ''
  return String(raw).split(',')[0].trim()
}
