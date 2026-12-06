// src/composables/useStudentDashboard.js
import { ref, onMounted } from 'vue'
import { lmsService } from '../services/lmsService'
import {
  calculateXP,
  determineBadges,
  calculateRank,
  getSubjectStatus,
} from '../domain/gamification'

export function useStudentDashboard() {
  const subjects = ref([])
  const loading = ref(false)
  const error = ref(null)

  const totalXP = ref(0)
  const allBadges = ref([])

  async function loadDashboard() {
    loading.value = true
    error.value = null
    try {
      const rawData = await lmsService.getStudentSubjects()

      let xpAccumulator = 0
      const badgeAccumulator = []

      // Olah data mentah menjadi data siap tampil
      subjects.value = rawData.map((subject) => {
        // Hitung XP & Badge
        const xp = calculateXP(subject.progress, subject.postTestScore)
        xpAccumulator += xp

        const badges = determineBadges(subject.progress, subject.postTestScore)
        badgeAccumulator.push(...badges)

        // Hitung Ranking
        const rank = calculateRank(subject.postTestScore, subject.allClassScores)
        const totalStudents = subject.allClassScores.length

        // Status Mapel
        const status = getSubjectStatus(subject.progress)

        return {
          ...subject,
          xp,
          badges,
          rank,
          totalStudents,
          status,
        }
      })

      totalXP.value = xpAccumulator
      // Hapus duplikasi badge (jika siswa dapat badge 'good' di 2 mapel, tampil 1 saja)
      const uniqueBadges = Array.from(new Map(badgeAccumulator.map((b) => [b.id, b])).values())
      allBadges.value = uniqueBadges
    } catch (err) {
      error.value = err?.message || 'Gagal memuat data'
    } finally {
      loading.value = false
    }
  }

  onMounted(loadDashboard)

  return { subjects, loading, error, totalXP, allBadges, reload: loadDashboard }
}
