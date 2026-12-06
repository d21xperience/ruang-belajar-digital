// src/composables/useGuruDashboardPage.js
import { ref, computed, reactive } from 'vue'
import { useQuasar } from 'quasar'
import repo from '../repositories/guruStateRepository'
import { useGuruDashboard } from './useGuruDashboard'
import { useAuth } from './useAuth'
import contentRepo from '../repositories/contentRepository'
import { getAssignmentsByTeacher } from '../repositories/assignmentRepository'
import { validateShareFile } from './useStudentShare'
import { seedTeacherMockData } from '../repositories/mockSeeder'
import { usePdfExport } from './usePdfExport'

export function useGuruDashboardPage() {
  const { currentUser, logout } = useAuth()
  const $q = useQuasar()
  const { exporting, exportElementToPdf } = usePdfExport()

  const activeYear = '2026/2027'
  const activeSemester = 'Ganjil'

  // 1. Setup RBAC & Filter Kelas
  const myAssignments = ref(
    getAssignmentsByTeacher(currentUser.value?.id, activeYear, activeSemester),
  )
  const myClassIds = computed(() => [...new Set(myAssignments.value.map((a) => a.classId))])
  const mySubjectIds = computed(() => [...new Set(myAssignments.value.map((a) => a.subjectId))])

  const rawState = repo.loadState()
  const state = reactive({
    ...rawState,
    classes: rawState.classes.filter((c) => myClassIds.value.includes(c.id)),
  })

  const filteredStudents = {}
  for (const classId of myClassIds.value) {
    if (rawState.students[classId]) filteredStudents[classId] = rawState.students[classId]
  }
  state.students = filteredStudents

  if (state.classes.length > 0 && !myClassIds.value.includes(state.activeClassId)) {
    state.activeClassId = state.classes[0].id
  }

  // 2. Setup Subject
  const ACTIVE_SUBJECT_KEY = 'guru-dashboard-subject'
  const subjects = computed(() =>
    contentRepo.getAllSubjects().filter((s) => mySubjectIds.value.includes(s.id)),
  )
  const activeSubjectId = ref(
    localStorage.getItem(ACTIVE_SUBJECT_KEY) || mySubjectIds.value[0] || 'ppkn',
  )
  const activeSubject = computed(
    () => subjects.value.find((s) => s.id === activeSubjectId.value) || null,
  )

  // 3. Setup Analytics
  const activeClass = computed(
    () => state.classes.find((c) => c.id === state.activeClassId) || null,
  )
  const {
    modules,
    students,
    studentSummaries,
    stats,
    moduleCompletion,
    scoreHistogram,
    needsHelp,
    weakestModules,
  } = useGuruDashboard(state, activeSubjectId)
  const sortedStudents = computed(() =>
    [...studentSummaries.value].sort((a, b) => a.name.localeCompare(b.name)),
  )

  // 4. Actions
  function selectSubject(subjectId) {
    if (subjectId === activeSubjectId.value) return
    activeSubjectId.value = subjectId
    localStorage.setItem(ACTIVE_SUBJECT_KEY, subjectId)
    $q.notify({
      type: 'info',
      message: `Menampilkan: ${activeSubject.value?.judul}`,
      position: 'top',
    })
  }

  function setActiveClass(id) {
    repo.setActiveClass(state, id)
  }

  function goToContentBuilder() {
    localStorage.setItem('content-builder-subject', activeSubjectId.value)
    window.location.href = '/#/content-builder'
  }

  function seedMockData() {
    seedTeacherMockData(currentUser.value.id, activeYear, activeSemester)
    $q.notify({ type: 'positive', message: 'Data demo dimuat. Memuat ulang...', position: 'top' })
    setTimeout(() => window.location.reload(), 1000)
  }

  const importing = ref(false)
  const fileInputRef = ref(null)

  function triggerImport() {
    fileInputRef.value?.click()
  }

  async function handleImportFiles(event) {
    const files = [...(event.target.files || [])]
    event.target.value = ''
    if (!files.length || !state.activeClassId) return

    importing.value = true
    let success = 0
    for (const file of files) {
      try {
        const data = JSON.parse(await file.text())
        validateShareFile(data)
        const detectedSubjectId = data.subjectId || 'ppkn'
        repo.addStudentImport(state, state.activeClassId, { ...data, subjectId: detectedSubjectId })
        success++
      } catch (e) {
        console.error(e)
      }
    }
    importing.value = false
    $q.notify({ type: 'positive', message: `${success} file berhasil diimport.`, position: 'top' })
  }

  async function exportReport(pdfTargetRef) {
    try {
      await exportElementToPdf(pdfTargetRef, {
        filename: `laporan-${activeClass.value?.nama || 'kelas'}.pdf`.toLowerCase(),
      })
    } catch (e) {
      $q.notify({ type: 'negative', message: `Gagal: ${e.message}`, position: 'top' })
    }
  }

  function confirmLogout() {
    $q.dialog({ title: 'Logout', message: 'Keluar dari dashboard?', cancel: true }).onOk(() => {
      logout()
      window.location.replace('/')
    })
  }

  return {
    currentUser,
    state,
    myAssignments,
    subjects,
    activeSubjectId,
    activeSubject,
    activeClass,
    modules,
    students,
    stats,
    moduleCompletion,
    scoreHistogram,
    needsHelp,
    weakestModules,
    sortedStudents,
    importing,
    exporting,
    fileInputRef,
    selectSubject,
    setActiveClass,
    goToContentBuilder,
    triggerImport,
    handleImportFiles,
    seedMockData,
    confirmLogout,
    exportReport,
  }
}
