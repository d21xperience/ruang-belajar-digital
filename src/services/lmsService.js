// src/services/lmsService.js
// import { httpGet } from './http' // Siapkan untuk masa depan
import { mockLms } from './__mocks__/lmsService.mock'

const USE_MOCK = true // Ganti ke false saat backend Golang siap

export const lmsService = {
  async getStudentSubjects() {
    if (USE_MOCK) return mockLms.getStudentSubjects()
    // return httpGet('/student/subjects')
    return []
  },

  async getTeacherStudents(subjectId, className) {
    if (USE_MOCK) return mockLms.getTeacherStudents(subjectId, className)
    // return httpGet('/teacher/students', { params: { subjectId, className } })
    return []
  },
}
