// src/composables/useTeacherProgress.js
import { ref } from 'vue'
import { lmsService } from '../services/lmsService'

export function useTeacherProgress() {
  const students = ref([])
  const loading = ref(false)
  const error = ref(null)

  async function loadStudents(subjectId, className) {
    loading.value = true
    error.value = null
    try {
      students.value = await lmsService.getTeacherStudents(subjectId, className)
    } catch (err) {
      error.value = err?.message || 'Gagal memuat data siswa'
    } finally {
      loading.value = false
    }
  }

  return { students, loading, error, loadStudents }
}
