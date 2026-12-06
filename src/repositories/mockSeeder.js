// src/repositories/mockSeeder.js
// File ini khusus untuk menyuntikkan data dummy guna keperluan testing/development

export function seedTeacherMockData(teacherId, activeYear, activeSemester) {
  // 1. Suntik Penugasan (Guru saat ini mengampu PPKn di kelas Demo)
  const mockAssign = [
    {
      id: 'assign-seed-1',
      teacherId: teacherId,
      classId: 'cls-seed-1',
      subjectId: 'ppkn',
      tahunAjaran: activeYear,
      semester: activeSemester,
      assignedAt: new Date().toISOString(),
    },
  ]
  localStorage.setItem('ppkn-teacher-assignments', JSON.stringify(mockAssign))

  // 2. Suntik Kelas & Siswa Demo
  const mockState = {
    schemaVersion: 1,
    classes: [
      {
        id: 'cls-seed-1',
        nama: 'X TKJ 1 (Demo)',
        tahunAjaran: activeYear,
        semester: activeSemester,
        createdAt: new Date().toISOString(),
      },
    ],
    students: {
      'cls-seed-1': {
        'andi-pratama@x-tkj-1-demo': {
          key: 'andi-pratama@x-tkj-1-demo',
          name: 'Andi Pratama',
          class: 'X TKJ 1 (Demo)',
          nis: '1001',
          subjects: ['ppkn'],
          progress: {
            modules: { 'module-01': { passed: true, postTestBestScore: 85, postTestAttempts: 1 } },
            finalTests: { ppkn: { completed: true, bestScore: 90, attempts: 1 } },
          },
        },
        'budi-santoso@x-tkj-1-demo': {
          key: 'budi-santoso@x-tkj-1-demo',
          name: 'Budi Santoso',
          class: 'X TKJ 1 (Demo)',
          nis: '1002',
          subjects: ['ppkn'],
          progress: {
            modules: { 'module-01': { passed: false, postTestBestScore: 60, postTestAttempts: 2 } },
            finalTests: { ppkn: { completed: false, bestScore: 0, attempts: 0 } },
          },
        },
      },
    },
    activeClassId: 'cls-seed-1',
    updatedAt: new Date().toISOString(),
  }
  localStorage.setItem('ppkn-guru-v1', JSON.stringify(mockState))
}
