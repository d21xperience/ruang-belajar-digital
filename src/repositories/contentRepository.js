// src/repositories/contentRepository.js
// =============================================================
// Multi-subject content repository.
// Menggunakan import.meta.glob untuk meload file JSON per bab.
// Final Test dipisahkan per Bab.
// =============================================================

import subjectsConfig from '../assets/subjects.json'
import rawHukum from '../assets/hukum.json'
import rawKomputer from '../assets/komputer.json'

import { validateContent } from './contentValidator'

const ACTIVE_SUBJECT_KEY = 'ppkn-active-subject'

export function getActiveSubjectId() {
  try {
    const stored = localStorage.getItem(ACTIVE_SUBJECT_KEY)
    if (stored && subjectsConfig.subjects.some((s) => s.id === stored)) return stored
  } catch { /* noop */ }
  return subjectsConfig.defaultSubject || 'ppkn'
}

export function setActiveSubjectId(subjectId) {
  if (!subjectsConfig.subjects.some((s) => s.id === subjectId)) return false
  try { localStorage.setItem(ACTIVE_SUBJECT_KEY, subjectId) } catch { /* noop */ }
  return true
}

const ppknBabs = import.meta.glob('../assets/ppkn/*.json', { eager: true })

function loadPPKnContent() {
  const modules = []
  const chapters = []
  const chapterFinalTests = {} // Menyimpan Final Test per bab

  const sortedFiles = Object.keys(ppknBabs).sort()

  for (const path of sortedFiles) {
    const fileData = ppknBabs[path].default || ppknBabs[path]
    
    if (fileData.modules && Array.isArray(fileData.modules)) {
      modules.push(...fileData.modules)
    }
    if (fileData.chapters && Array.isArray(fileData.chapters)) {
      chapters.push(...fileData.chapters)
    }
    if (fileData.finalTest && fileData.finalTest.questions && fileData.finalTest.questions.length > 0) {
      const chapId = fileData.babId || 'unknown'
      chapterFinalTests[chapId] = {
        ...fileData.finalTest,
        chapterId: chapId
      }
    }
  }

  return { chapters, modules, chapterFinalTests }
}

function normalizeContent(raw) {
  if (!raw) return { chapters: [], modules: [], finalTest: null }
  if (Array.isArray(raw)) return { chapters: [], modules: raw, finalTest: null }
  return {
    chapters: raw.chapters || [],
    modules: raw.modules || [],
    finalTest: raw.finalTest || null,
    contentVersion: raw.contentVersion || '0.0.0',
    updatedAt: raw.updatedAt || null,
  }
}

function tagSubject(content, subjectId) {
  const modules = (content.modules || []).map((m) => ({ ...m, subjectId }))
  return { ...content, subjectId, modules }
}

let cachedContents = null

function loadAllContent() {
  if (cachedContents) return cachedContents

  const ppknData = loadPPKnContent()

  const contents = {
    ppkn: tagSubject(normalizeContent({ ...ppknData, finalTest: null }), 'ppkn'),
    hukum: tagSubject(normalizeContent(rawHukum), 'hukum'),
    komputer: tagSubject(normalizeContent(rawKomputer), 'komputer'),
  }

  // Simpan data chapterFinalTests khusus untuk ppkn
  contents.ppkn.chapterFinalTests = ppknData.chapterFinalTests

  for (const [subjectId, content] of Object.entries(contents)) {
    if (!content.modules?.length) continue
    try {
      validateContent({ contentVersion: content.contentVersion, modules: content.modules, finalTest: content.finalTest })
    } catch (e) {
      console.warn(`[ContentRepo] Validasi subject "${subjectId}" gagal:`, e.message)
    }
  }

  cachedContents = contents
  return cachedContents
}

export function clearCache() { cachedContents = null }

export function getRawContent(subjectId) {
  const contents = loadAllContent()
  const c = contents[subjectId]
  if (!c) return null
  return JSON.parse(JSON.stringify({
    contentVersion: c.contentVersion,
    updatedAt: c.updatedAt,
    subjectId: c.subjectId,
    chapters: c.chapters || [],
    modules: c.modules || [],
    finalTest: c.finalTest || null,
  }))
}

export function hasContent(subjectId) {
  const contents = loadAllContent()
  const c = contents[subjectId]
  return !!c && ((c.modules?.length || 0) > 0 || c.finalTest)
}

export function getSubjectStats(subjectId) {
  const contents = loadAllContent()
  const c = contents[subjectId]
  if (!c) return { modules: 0, finalQuestions: 0, sections: 0 }
  const modules = c.modules || []
  return {
    modules: modules.length,
    finalQuestions: Object.values(c.chapterFinalTests || {}).reduce((sum, ft) => sum + (ft.questions?.length || 0), 0),
    sections: modules.reduce((sum, m) => sum + (m.sections?.length || 0), 0),
  }
}

export function getAllSubjects() { return subjectsConfig.subjects || [] }
export function getSubjectById(subjectId) { return (subjectsConfig.subjects || []).find((s) => s.id === subjectId) || null }
export function getSubjectByFile(filename) { return (subjectsConfig.subjects || []).find((s) => s.file === filename) || null }

export function getChaptersBySubject(subjectId) {
  const contents = loadAllContent()
  return contents[subjectId]?.chapters || []
}

export function getModulesByChapter(subjectId, chapterId) {
  return getModulesBySubject(subjectId).filter((m) => m.chapterId === chapterId)
}

export function getAllModules() {
  const contents = loadAllContent()
  return Object.values(contents).flatMap((c) => c.modules || [])
}

export function getModulesBySubject(subjectId) {
  const contents = loadAllContent()
  return contents[subjectId]?.modules || []
}

export function getActiveModules() { return getModulesBySubject(getActiveSubjectId()) }

export function getModuleById(moduleId) {
  const contents = loadAllContent()
  for (const content of Object.values(contents)) {
    const found = (content.modules || []).find((m) => m.id === moduleId)
    if (found) return found
  }
  return null
}

export function getModuleInSubject(subjectId, moduleId) {
  return getModulesBySubject(subjectId).find((m) => m.id === moduleId) || null
}

export function getLessonById(moduleId, lessonId) {
  const mod = getModuleById(moduleId)
  return mod?.sections?.find((s) => s.id === lessonId) || null
}

export function getFreeTestQuestions(moduleId) {
  return getModuleById(moduleId)?.freeTest?.questions || []
}

export function getPostTestQuestions(moduleId) {
  return getModuleById(moduleId)?.postTest?.questions || []
}

// ═══════════════════════════════════════════════════════════
// Final Test per Bab
// ═══════════════════════════════════════════════════════════
export function getFinalTestQuestionsByChapter(subjectId, chapterId) {
  const contents = loadAllContent()
  return contents[subjectId]?.chapterFinalTests?.[chapterId]?.questions || []
}

export function getFinalTestMetaByChapter(subjectId, chapterId) {
  const contents = loadAllContent()
  const ft = contents[subjectId]?.chapterFinalTests?.[chapterId]
  if (!ft) return null
  return {
    id: ft.id,
    judul: ft.judul,
    passingScore: ft.passingScore,
    totalQuestions: (ft.questions || []).length,
  }
}

// ═══════════════════════════════════════════════════════════
// Fallback Final Test (Lama)
// ═══════════════════════════════════════════════════════════
export function getFinalTestQuestions(subjectId = getActiveSubjectId()) {
  const contents = loadAllContent()
  return contents[subjectId]?.finalTest?.questions || []
}

export function getFinalTestMeta(subjectId = getActiveSubjectId()) {
  const contents = loadAllContent()
  const ft = contents[subjectId]?.finalTest
  if (!ft) return null
  return { id: ft.id, judul: ft.judul, passingScore: ft.passingScore, totalQuestions: (ft.questions || []).length }
}

export function hasFinalTest(subjectId = getActiveSubjectId()) {
  const contents = loadAllContent()
  return !!contents[subjectId]?.finalTest
}

export function findQuestionById(questionId) {
  const contents = loadAllContent()
  for (const [subjectId, content] of Object.entries(contents)) {
    const finalQ = content.finalTest?.questions?.find((q) => q.id === questionId)
    if (finalQ) return { ...finalQ, source: 'final', subjectId, moduleId: finalQ.moduleId }

    for (const mod of content.modules || []) {
      const fq = mod.freeTest?.questions?.find((q) => q.id === questionId)
      if (fq) return { ...fq, source: 'free', subjectId, moduleId: mod.id }
      const pq = mod.postTest?.questions?.find((q) => q.id === questionId)
      if (pq) return { ...pq, source: 'post', subjectId, moduleId: mod.id }
    }
  }
  return null
}

export function getContentMeta(subjectId = null) {
  const contents = loadAllContent()
  if (subjectId) {
    const c = contents[subjectId]
    return {
      subjectId,
      contentVersion: c?.contentVersion || '0.0.0',
      updatedAt: c?.updatedAt || null,
      totalModules: c?.modules?.length || 0,
      totalFinalQuestions: c?.finalTest?.questions?.length || 0,
    }
  }
  return {
    contentVersion: subjectsConfig.contentVersion || '0.0.0',
    subjects: Object.keys(contents).length,
    totalModules: Object.values(contents).reduce((sum, c) => sum + (c.modules?.length || 0), 0),
  }
}

export default {
  getActiveSubjectId, setActiveSubjectId, getAllSubjects, getSubjectById, getSubjectByFile,
  getChaptersBySubject, getModulesByChapter, getAllModules, getModulesBySubject, getActiveModules,
  getModuleById, getModuleInSubject, getLessonById, getFreeTestQuestions, getPostTestQuestions,
  getFinalTestQuestionsByChapter, getFinalTestMetaByChapter,
  getFinalTestQuestions, getFinalTestMeta, hasFinalTest,
  findQuestionById, getContentMeta, clearCache, getRawContent, hasContent, getSubjectStats,
}
