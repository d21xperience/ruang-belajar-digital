// src/services/__mocks__/lmsService.mock.js
// Mock data untuk LMS

const MOCK_SUBJECTS_SISWA = [
  {
    id: 'sub-01',
    nama: 'Pendidikan Pancasila',
    kelas: 'X TKJ 1',
    progress: 75,
    preTestScore: 80,
    postTestScore: 85,
    allClassScores: [85, 90, 85, 70, 60, 85, 95, 80], // Untuk hitung ranking
  },
  {
    id: 'sub-02',
    nama: 'Ilmu Hukum',
    kelas: 'X TKJ 1',
    progress: 100,
    preTestScore: 75,
    postTestScore: 95,
    allClassScores: [95, 85, 90, 70, 60, 85, 75, 80],
  },
  {
    id: 'sub-03',
    nama: 'Komputer & Jaringan',
    kelas: 'X TKJ 1',
    progress: 20,
    preTestScore: 0,
    postTestScore: 0,
    allClassScores: [90, 85, 80, 70, 95],
  },
]

const MOCK_STUDENTS_GURU = [
  { id: 's1', nama: 'Andi Pratama', nis: '1001', progress: 75, preTest: 80, postTest: 85 },
  { id: 's2', nama: 'Budi Santoso', nis: '1002', progress: 100, preTest: 75, postTest: 95 },
  { id: 's3', nama: 'Citra Lestari', nis: '1003', progress: 20, preTest: 60, postTest: 0 },
]

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const mockLms = {
  async getStudentSubjects() {
    await delay(300)
    return MOCK_SUBJECTS_SISWA
  },

  async getTeacherStudents(subjectId, className) {
    await delay(300)
    console.log('subjectId-className param', subjectId, className)
    // Dalam implementasi nyata, filter berdasarkan subjectId & className
    return MOCK_STUDENTS_GURU
  },
}
