// src/repositories/masterDataRepository.js
import teachersConfig from '../config/teachers.json'
import studentsConfig from '../config/students.json'
import subjectsConfig from '../assets/subjects.json'

const STORAGE_KEY = 'ppkn-master-data-v1'

// Inisialisasi awal dari file JSON statis
function getInitialData() {
  return {
    teachers: teachersConfig.teachers || [],
    students: studentsConfig.students || [],
    subjects: subjectsConfig.subjects || [],
  }
}

function loadData() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored)
  } catch (e) {
    console.warn('Gagal load master data', e)
  }
  const initial = getInitialData()
  saveData(initial)
  return initial
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}
function generateDefaultPassword(role) {
  const rand = Math.floor(1000 + Math.random() * 9000)
  return role === 'siswa' ? `Siswa${rand}!` : `RBD${rand}!`
}
export const masterDataRepo = {
  getTeachers() {
    return loadData().teachers
  },
  getStudents() {
    return loadData().students
  },
  getSubjects() {
    return loadData().subjects
  },

  addTeacher(teacher) {
    const data = loadData()
    // Generate ID sederhana
    teacher.id = `t-${Date.now()}`
    teacher.role = 'teacher'
    teacher.active = true
    // Mock password hash (di produksi gunakan util hash)
    teacher.passwordHash = '13b839c3b9e08793afcf13b03d1b34b418c4aabca69b9157bf5ef22a4ca40713'
    data.teachers.push(teacher)
    saveData(data)
    return teacher
  },

  addTeachersBulk(teachers) {
    const data = loadData()
    const newTeachers = teachers.map((t, idx) => ({
      id: `t-bulk-${Date.now()}-${idx}`,
      nama: t.nama,
      username: t.username,
      role: 'teacher',
      active: true,
      passwordHash: '13b839c3b9e08793afcf13b03d1b34b418c4aabca69b9157bf5ef22a4ca40713',
    }))
    data.teachers.push(...newTeachers)
    saveData(data)
    return newTeachers.length
  },

  deleteTeacher(id) {
    const data = loadData()
    data.teachers = data.teachers.filter((t) => t.id !== id)
    saveData(data)
  },
  /**
   * Mengambil semua user (guru + siswa) untuk ditampilkan di tabel Manajemen Akun
   */
  getAllUsers() {
    const data = loadData()
    return [
      ...data.teachers.map((t) => ({ ...t, type: 'teacher' })),
      ...data.students.map((s) => ({ ...s, type: 'student' })),
    ]
  },
  /**
   * Reset password ke default
   */
  resetPassword(userId, role) {
    const data = loadData()
    const newPassword = generateDefaultPassword(role)
    const passwordHash = `hash-${newPassword}` // Simulasi hash untuk mock

    if (role === 'teacher' || role === 'admin') {
      const teacher = data.teachers.find((t) => t.id === userId)
      if (teacher) teacher.passwordHash = passwordHash
    } else {
      const student = data.students.find((s) => s.id === userId)
      if (student) student.passwordHash = passwordHash
    }

    saveData(data)
    return newPassword
  },

  /**
   * Ubah Role user (misal dari siswa jadi guru, atau guru jadi admin)
   */
  updateUserRole(userId, type, newRole) {
    const data = loadData()
    if (type === 'teacher') {
      const teacher = data.teachers.find((t) => t.id === userId)
      if (teacher) teacher.role = newRole
    } else {
      const student = data.students.find((s) => s.id === userId)
      if (student) student.role = newRole
    }
    saveData(data)
  },
}
