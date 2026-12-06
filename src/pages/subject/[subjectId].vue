<template>
  <q-page class="subject-page">
    <div v-if="!subject" class="not-found-wrap">
      <q-card flat bordered class="not-found-card">
        <q-icon name="search_off" size="48px" color="grey-5" />
        <h2 class="nf-title">Subject tidak ditemukan</h2>
        <p class="nf-desc">Subject "{{ subjectId }}" tidak terdaftar di platform ini.</p>
        <q-btn class="btn-primary-tech" unelevated label="Kembali ke Beranda" icon="home" @click="$router.push('/')" />
      </q-card>
    </div>

    <template v-else>
      <section class="subject-hero" :style="{ '--subject-color': subject.color }" data-tour-subject="hero">
        <div class="sh-inner">
          <q-btn flat dense icon="arrow_back" label="Kembali ke Beranda" class="sh-back" @click="$router.push('/')" />
          <div class="sh-content">
            <div class="sh-icon"><q-icon :name="subject.icon" size="40px" /></div>
            <div class="sh-meta">
              <div class="sh-tingkat">{{ subject.metadata?.tingkat || 'Umum' }}</div>
              <h1 class="sh-title">{{ subject.judul }}</h1>
              <p class="sh-desc">{{ subject.deskripsi }}</p>
              <div class="sh-stats">
                <span class="sh-stat"><b>{{ chapters.length }}</b> bab</span>
                <span class="sh-stat-dot">·</span>
                <span class="sh-stat"><b>{{ modules.length }}</b> modul</span>
                <span class="sh-stat-dot">·</span>
                <span class="sh-stat">KKM <b>{{ passingScore }}</b></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section v-if="hasProgress" class="subject-progress" data-tour-subject="progress">
        <div class="sp-inner">
          <div class="sp-head">
            <span class="mono-tag">PROGRES ANDA</span>
            <span class="sp-percent">{{ globalProgress.percent }}%</span>
          </div>
          <div class="sp-ruler">
            <div v-for="mod in modules" :key="mod.id" class="sp-tick" :class="{
              'sp-tick--done': moduleStatus(mod.id) === 'passed',
              'sp-tick--active': moduleStatus(mod.id) === 'active',
              'sp-tick--locked': moduleStatus(mod.id) === 'locked',
            }" />
          </div>
          <div class="sp-caption">{{ globalProgress.passedModules }} dari {{ modules.length }} modul selesai</div>
        </div>
      </section>

      <section class="subject-modules" data-tour-subject="modules">
        <div class="sm-inner">
          <div class="sm-head">
            <h2 class="sm-title">Struktur Pembelajaran</h2>
            <p class="sm-subtitle">Klik pada bab untuk melihat daftar modul</p>
          </div>

          <div v-if="!modules.length" class="sm-empty">
            <q-icon name="hourglass_empty" size="40px" color="grey-5" />
            <h3>Konten sedang disiapkan</h3>
            <p>Modul untuk subject ini belum tersedia. Silakan kembali lagi nanti.</p>
            <q-btn class="btn-primary-tech" unelevated label="Kembali ke Beranda" icon="home" @click="$router.push('/')" />
          </div>

          <div v-else class="sm-list">
            <q-expansion-item v-for="(chap) in chapters" :key="chap.id" class="sm-chapter-expansion" expand-separator>
              <template v-slot:header>
                <q-item-section avatar>
                  <q-avatar color="gold-2" text-color="navy-900" size="32px" font-size="14px" class="text-weight-bold">
                    {{ String(chap.urutan).padStart(2, '0') }}
                  </q-avatar>
                </q-item-section>
                <q-item-section>
                  <q-item-label class="sm-chapter-title">{{ chap.judul }}</q-item-label>
                  <q-item-label caption class="sm-chapter-desc">{{ chap.deskripsi }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-chip size="sm" color="grey-2" text-color="ink-900" class="text-weight-medium">
                    {{ groupedModules[chap.id]?.length || 0 }} Modul
                  </q-chip>
                </q-item-section>
              </template>

              <div class="sm-chapter-content">
                <div v-if="!groupedModules[chap.id]?.length" class="sm-chapter-empty">
                  <q-icon name="hourglass_empty" size="16px" />
                  Modul untuk bab ini belum tersedia.
                </div>

                <div v-for="(mod, mIndex) in groupedModules[chap.id]" :key="mod.id" class="sm-row">
                  <div class="sm-node-col">
                    <div class="sm-node" :class="`sm-node--${moduleStatus(mod.id)}`">
                      <q-icon v-if="moduleStatus(mod.id) === 'passed'" name="check" size="18px" />
                      <q-icon v-else-if="moduleStatus(mod.id) === 'locked'" name="lock" size="16px" />
                      <span v-else class="mono-tag">{{ String(mIndex + 1).padStart(2, '0') }}</span>
                    </div>
                    <div v-if="mIndex < groupedModules[chap.id].length - 1" class="sm-connector" />
                  </div>

                  <q-card flat bordered class="sm-card" :class="`sm-card--${moduleStatus(mod.id)}`">
                    <div class="sm-card-head">
                      <span class="mono-tag">MODUL {{ String(mIndex + 1).padStart(2, '0') }}</span>
                      <span class="sm-pill" :class="`sm-pill--${moduleStatus(mod.id)}`">{{ statusLabel(mod.id) }}</span>
                    </div>
                    <h3 class="sm-module-title">{{ mod.judul }}</h3>
                    <p class="sm-module-desc">{{ mod.deskripsi }}</p>

                    <div v-if="moduleStatus(mod.id) === 'locked'" class="sm-lock-note">
                      Selesaikan modul sebelumnya dengan nilai ≥ KKM {{ passingScore }}.
                    </div>

                    <q-btn v-else class="sm-btn" :class="moduleStatus(mod.id) === 'passed' ? 'btn-ghost-tech' : 'btn-primary-tech'" unelevated :outline="moduleStatus(mod.id) === 'passed'" :label="buttonLabel(mod.id)" icon-right="chevron_right" @click="openModule(mod.id)" />
                  </q-card>
                </div>

                <!-- FINAL TEST PER BAB -->
                <div v-if="groupedModules[chap.id]?.length" class="sm-row sm-final-row">
                  <div class="sm-node-col">
                    <div class="sm-node" :class="isChapterFinalTestUnlocked(chap.id) ? 'sm-node--active' : 'sm-node--locked'">
                      <q-icon v-if="!isChapterFinalTestUnlocked(chap.id)" name="lock" size="16px" />
                      <q-icon v-else name="flag" size="18px" />
                    </div>
                  </div>
                  <q-card flat bordered class="sm-card sm-card--final" :class="isChapterFinalTestUnlocked(chap.id) ? 'sm-card--active' : 'sm-card--locked'">
                    <div class="sm-card-head">
                      <span class="mono-tag">EVALUASI AKHIR</span>
                      <span class="sm-pill" :class="isChapterFinalTestUnlocked(chap.id) ? 'sm-pill--active' : 'sm-pill--locked'">
                        {{ isChapterFinalTestUnlocked(chap.id) ? 'Tersedia' : 'Terkunci' }}
                      </span>
                    </div>
                    <h3 class="sm-module-title">Final Test — {{ chap.judul }}</h3>
                    <p class="sm-module-desc">Uji pemahaman Anda untuk seluruh materi di bab ini.</p>

                    <div v-if="!isChapterFinalTestUnlocked(chap.id)" class="sm-lock-note">
                      Selesaikan seluruh modul di bab ini dengan nilai ≥ KKM {{ passingScore }}.
                    </div>

                    <q-btn v-else class="sm-btn btn-primary-tech" unelevated label="Mulai Final Test" icon="flag" @click="startFinalTest(chap.id)" />
                  </q-card>
                </div>

              </div>
            </q-expansion-item>
          </div>
        </div>
      </section>
    </template>
  </q-page>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSubject } from '../../composables/useSubject'
import { useLearningProgress } from '../../composables/useLearningProgress'
import contentRepo from '../../repositories/contentRepository'
import LEARNING_CONFIG from '../../config/learning.js'

const route = useRoute()
const router = useRouter()
const subjectId = computed(() => route.params.subjectId)

const { setActive } = useSubject()
onMounted(() => { if (subjectId.value) setActive(subjectId.value) })

const subject = computed(() => contentRepo.getSubjectById(subjectId.value))
const chapters = computed(() => contentRepo.getChaptersBySubject(subjectId.value))
const modules = computed(() => {
  const list = contentRepo.getModulesBySubject(subjectId.value)
  return [...list].sort((a, b) => (a.urutan || 0) - (b.urutan || 0))
})

const groupedModules = computed(() => {
  const groups = {}
  chapters.value.forEach((chap) => {
    groups[chap.id] = modules.value.filter((m) => m.chapterId === chap.id)
  })
  return groups
})

const passingScore = computed(() => {
  const meta = contentRepo.getFinalTestMeta(subjectId.value)
  return meta?.passingScore ?? LEARNING_CONFIG.passingScore
})

const { globalProgress, moduleStatus, isChapterFinalTestUnlocked } = useLearningProgress()
const hasProgress = computed(() => globalProgress.value.passedModules > 0)

function statusLabel(moduleId) {
  const s = moduleStatus(moduleId)
  return { passed: '✓ Lulus KKM', active: '▶ Sedang Belajar', available: '○ Belum Mulai', locked: '🔒 Terkunci' }[s]
}

function buttonLabel(moduleId) {
  const s = moduleStatus(moduleId)
  if (s === 'passed') return 'Tinjau Ulang'
  if (s === 'active') return 'Lanjutkan Belajar'
  return 'Mulai Belajar'
}

function openModule(moduleId) { router.push(`/materi/${moduleId}`) }
function startFinalTest(chapterId) { router.push({ path: '/final-test', query: { chapter: chapterId } }) }
</script>

<style scoped src="../../css/pages/subject.scss"></style>
