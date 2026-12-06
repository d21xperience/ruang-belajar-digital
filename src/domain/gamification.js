// src/domain/gamification.js

/**
 * Menghitung total XP berdasarkan progress dan nilai
 */
export function calculateXP(progressPercentage, postTestScore) {
  const baseXP = Math.floor(progressPercentage * 10)
  const testXP = postTestScore ? postTestScore * 2 : 0
  return baseXP + testXP
}

/**
 * Menentukan badge berdasarkan nilai dan progress
 */
export function determineBadges(progressPercentage, postTestScore) {
  const badges = []
  if (progressPercentage === 100) {
    badges.push({ id: 'finisher', label: 'Materi Tuntas', icon: 'verified', color: 'green' })
  }
  if (postTestScore >= 90) {
    badges.push({ id: 'excellent', label: 'Nilai Cemerlang', icon: 'star', color: 'amber' })
  }
  if (postTestScore >= 75 && postTestScore < 90) {
    badges.push({ id: 'good', label: 'Nilai Baik', icon: 'thumb_up', color: 'blue' })
  }
  return badges
}

/**
 * Menghitung ranking siswa di kelas
 * @param {number} studentScore Nilai siswa ini
 * @param {Array<number>} allScores Nilai seluruh siswa di kelas
 * @returns {number} Posisi ranking (1-indexed)
 */
export function calculateRank(studentScore, allScores) {
  if (!allScores || allScores.length === 0) return '-'
  // Urutkan descending, cari index
  const sorted = [...allScores].sort((a, b) => b - a)
  return sorted.indexOf(studentScore) + 1
}

/**
 * Menentukan status mapel
 */
export function getSubjectStatus(progress) {
  if (progress === 0) return { label: 'Belum Dimulai', color: 'grey' }
  if (progress < 100) return { label: 'Sedang Belajar', color: 'orange' }
  return { label: 'Selesai', color: 'green' }
}
