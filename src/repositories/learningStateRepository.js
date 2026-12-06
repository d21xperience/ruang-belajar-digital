// src/repositories/learningStateRepository.js
import storageAdapter from './storageAdapter'
import LEARNING_CONFIG from '../config/learning.js'

const STATE_KEY = LEARNING_CONFIG.storageNamespace

function emptyState() {
  return {
    schemaVersion: LEARNING_CONFIG.schemaVersion,
    modules: {},
    finalTest: { attempts: 0, bestScore: 0, completed: false, lastAttemptAt: null }, // Legacy
    chapterFinalTests: {}, // Menyimpan hasil final test per bab
    attempts: [],
    updatedAt: null,
  }
}

export function loadState() {
  const raw = storageAdapter.getJSON(STATE_KEY, null)
  if (!raw) {
    const initial = emptyState()
    saveState(initial)
    return initial
  }
  return { ...emptyState(), ...raw }
}

export function saveState(state) {
  state.updatedAt = new Date().toISOString()
  storageAdapter.setJSON(STATE_KEY, state)
}

export function resetState() {
  storageAdapter.remove(STATE_KEY)
  const fresh = emptyState()
  saveState(fresh)
  return fresh
}

export function getModuleProgress(state, moduleId) {
  return state.modules[moduleId] || {
    freeTestCompleted: false, freeTestBestScore: 0, postTestAttempts: 0, postTestBestScore: 0, passed: false, lastAttemptAt: null,
  }
}

export function recordFreeTest(state, moduleId, score) {
  const p = getModuleProgress(state, moduleId)
  p.freeTestCompleted = true
  p.freeTestBestScore = Math.max(p.freeTestBestScore || 0, score)
  p.lastAttemptAt = new Date().toISOString()
  state.modules[moduleId] = p
  saveState(state)
  return p
}

export function recordPostTest(state, moduleId, score, passingScore) {
  const p = getModuleProgress(state, moduleId)
  p.postTestAttempts = (p.postTestAttempts || 0) + 1
  p.postTestBestScore = Math.max(p.postTestBestScore || 0, score)
  p.lastAttemptAt = new Date().toISOString()
  if (score >= passingScore) p.passed = true
  state.modules[moduleId] = p
  saveState(state)
  return p
}

// ═══ Perekaman Final Test per Bab ═══
export function recordChapterFinalTest(state, chapterId, score, passingScore) {
  if (!state.chapterFinalTests) state.chapterFinalTests = {}
  const ft = state.chapterFinalTests[chapterId] || { attempts: 0, bestScore: 0, completed: false, lastAttemptAt: null }
  
  ft.attempts = (ft.attempts || 0) + 1
  ft.bestScore = Math.max(ft.bestScore || 0, score)
  ft.lastAttemptAt = new Date().toISOString()
  
  if (score >= passingScore) ft.completed = true
  
  state.chapterFinalTests[chapterId] = ft
  saveState(state)
  return ft
}

export function isModuleUnlocked(state, orderedModules, moduleIndex) {
  if (moduleIndex === 0) return true
  const prev = orderedModules[moduleIndex - 1]
  if (!prev) return false
  return !!getModuleProgress(state, prev.id).passed
}

// ═══ Unlock Final Test per Bab ═══
export function isChapterFinalTestUnlocked(state, chapterModules) {
  if (!chapterModules || chapterModules.length === 0) return false
  return chapterModules.every((m) => getModuleProgress(state, m.id).passed)
}

export function getGlobalProgress(state, orderedModules) {
  const total = orderedModules.length
  const passed = orderedModules.filter((m) => getModuleProgress(state, m.id).passed).length
  return {
    totalModules: total,
    passedModules: passed,
    percent: total ? Math.round((passed / total) * 100) : 0,
  }
}

export default {
  loadState, saveState, resetState, getModuleProgress, recordFreeTest, recordPostTest,
  recordChapterFinalTest, isModuleUnlocked, isChapterFinalTestUnlocked, getGlobalProgress,
}
