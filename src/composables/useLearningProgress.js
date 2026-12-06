// src/composables/useLearningProgress.js
import { ref, computed } from 'vue'
import repo from '../repositories/learningStateRepository'
import contentRepo from '../repositories/contentRepository'
import LEARNING_CONFIG from '../config/learning.js'
import { useSubject } from './useSubject'

const state = ref(repo.loadState())

function refresh() {
  state.value = repo.loadState()
}

export function useLearningProgress() {
  const { activeSubjectId } = useSubject()

  const orderedModules = computed(() => {
    const modules = contentRepo.getModulesBySubject(activeSubjectId.value)
    return [...modules].sort((a, b) => (a.urutan || 0) - (b.urutan || 0))
  })

  const globalProgress = computed(() => repo.getGlobalProgress(state.value, orderedModules.value))

  function getChapterModules(moduleId) {
    const targetModule = orderedModules.value.find((m) => m.id === moduleId)
    if (!targetModule) return []
    return orderedModules.value.filter((m) => m.chapterId === targetModule.chapterId)
  }

  function moduleStatus(moduleId) {
    const p = repo.getModuleProgress(state.value, moduleId)
    const chapterModules = getChapterModules(moduleId)
    const idxInChapter = chapterModules.findIndex((m) => m.id === moduleId)
    const unlocked = repo.isModuleUnlocked(state.value, chapterModules, idxInChapter)
    
    if (p.passed) return 'passed'
    if (!unlocked) return 'locked'
    if (p.postTestAttempts > 0 || p.freeTestCompleted) return 'active'
    return 'available'
  }

  function isUnlocked(moduleId) {
    const chapterModules = getChapterModules(moduleId)
    const idxInChapter = chapterModules.findIndex((m) => m.id === moduleId)
    if (idxInChapter < 0) return false
    return repo.isModuleUnlocked(state.value, chapterModules, idxInChapter)
  }

  // ═══ Final Test per Bab ═══
  function isChapterFinalTestUnlocked(chapterId) {
    const chapterModules = orderedModules.value.filter(m => m.chapterId === chapterId)
    return repo.isChapterFinalTestUnlocked(state.value, chapterModules)
  }

  function chapterFinalTestState(chapterId) {
    return state.value.chapterFinalTests?.[chapterId] || { attempts: 0, bestScore: 0, completed: false }
  }

  function recordFinalTest(chapterId, score) {
    const meta = contentRepo.getFinalTestMetaByChapter(activeSubjectId.value, chapterId)
    const passing = meta?.passingScore ?? LEARNING_CONFIG.passingScore
    repo.recordChapterFinalTest(state.value, chapterId, score, passing)
    refresh()
  }

  function moduleProgress(moduleId) { return repo.getModuleProgress(state.value, moduleId) }

  function recordFreeTest(moduleId, score) {
    repo.recordFreeTest(state.value, moduleId, score)
    refresh()
  }

  function recordPostTest(moduleId, score) {
    const mod = contentRepo.getModuleById(moduleId)
    const passing = mod?.postTest?.passingScore ?? mod?.passingScore ?? LEARNING_CONFIG.passingScore
    repo.recordPostTest(state.value, moduleId, score, passing)
    refresh()
  }

  function resetProgress() { repo.resetState(); refresh() }

  return {
    state, activeSubjectId, orderedModules, globalProgress,
    moduleStatus, isUnlocked, moduleProgress, recordFreeTest, recordPostTest,
    isChapterFinalTestUnlocked, chapterFinalTestState, recordFinalTest,
    resetProgress, refresh,
  }
}

export default useLearningProgress
