// src/repositories/assignmentRepository.js
// =============================================================
// Menyimpan relasi Guru - Kelas - Mata Pelajaran
// Disimpan di localStorage sebagai placeholder sebelum backend siap
// =============================================================

const ASSIGNMENT_KEY = 'ppkn-teacher-assignments'

export function getAssignments() {
  try {
    const raw = localStorage.getItem(ASSIGNMENT_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

// src/repositories/assignmentRepository.js

export function saveAssignment(payload) {
  const assignments = getAssignments()

  // payload berisi: { teacherId, classId, subjectId, tahunAjaran, semester }
  const exists = assignments.find(
    (a) =>
      a.teacherId === payload.teacherId &&
      a.classId === payload.classId &&
      a.subjectId === payload.subjectId &&
      a.tahunAjaran === payload.tahunAjaran &&
      a.semester === payload.semester,
  )
  if (exists) return false

  assignments.push({
    id: `assign-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    ...payload,
    assignedAt: new Date().toISOString(),
  })

  localStorage.setItem(ASSIGNMENT_KEY, JSON.stringify(assignments))
  return true
}

export function removeAssignment(id) {
  const assignments = getAssignments().filter((a) => a.id !== id)
  localStorage.setItem(ASSIGNMENT_KEY, JSON.stringify(assignments))
}
// Tambahkan fungsi ini di dalam file assignmentRepository.js

export function getAssignmentsByTeacher(teacherId, tahunAjaran = null, semester = null) {
  const assignments = getAssignments()
  return assignments.filter((a) => {
    let match = a.teacherId === teacherId
    if (tahunAjaran) match = match && a.tahunAjaran === tahunAjaran
    if (semester) match = match && a.semester === semester
    return match
  })
}
export default {
  getAssignments,
  saveAssignment,
  removeAssignment,
  getAssignmentsByTeacher,
}
