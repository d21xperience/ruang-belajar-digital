<template>
  <q-page class="landing-page">
    <!-- ═══════════════════════════════════════════════════════
         HERO — Visi platform + stats
         ═══════════════════════════════════════════════════════ -->
    <section class="hero" data-tour="landing-hero">
      <div class="hero-inner">
        <div class="hero-content">
          <div class="eyebrow-tech">Ruang Belajar Digital</div>
          <h1 class="hero-title">Jelajahi berbagai mata pelajaran dalam satu tempat</h1>
          <p class="hero-desc">
            Dari Pendidikan Pancasila hingga Ilmu Hukum dan Komputer Jaringan — belajar mandiri,
            kapan saja, di mana saja. Bahkan tanpa internet.
          </p>
          <div class="hero-actions">
            <q-btn
              class="btn-primary-tech hero-btn"
              unelevated
              icon="explore"
              label="Mulai Jelajahi"
              @click="scrollToSubjects"
            />
            <q-btn
              v-if="hasProgress"
              class="btn-ghost-tech hero-btn"
              outline
              icon="trending_up"
              label="Lihat Analitik"
              @click="$router.push('/analitik')"
            />
          </div>
        </div>

        <!-- Stats panel -->
        <div class="hero-stats" data-tour="landing-stats">
          <div class="hs-title">
            <span class="mono-tag hs-mono-tag">KATALOG KONTEN</span>
          </div>
          <div class="hs-grid">
            <div class="hs-item">
              <div class="hs-num">{{ subjects.length }}</div>
              <div class="hs-label">Mata Pelajaran</div>
            </div>
            <div class="hs-item">
              <div class="hs-num">{{ totalModules }}</div>
              <div class="hs-label">Total Modul</div>
            </div>
            <div class="hs-item">
              <div class="hs-num">{{ totalFinalQuestions }}</div>
              <div class="hs-label">Soal Final</div>
            </div>
            <div class="hs-item">
              <div class="hs-num">∞</div>
              <div class="hs-label">Akses Gratis</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════
         CONTINUE LEARNING — muncul jika user sudah ada progress
         ═══════════════════════════════════════════════════════ -->
    <section v-if="hasProgress" class="section-continue" data-tour="landing-continue">
      <ContinueLearning />
    </section>

    <!-- ═══════════════════════════════════════════════════════
         SUBJECTS — grid kartu per mata pelajaran
         ═══════════════════════════════════════════════════════ -->
    <section ref="subjectsSectionRef" class="section-subjects" data-tour="landing-subjects">
      <div class="section-head">
        <h2 class="section-title">Jelajahi Konten</h2>
        <p class="section-subtitle">
          Pilih mata pelajaran untuk mulai belajar. Setiap subject memiliki modul berjenjang dengan
          kuis dan evaluasi akhir.
        </p>
      </div>

      <div
        v-for="(subj, index) in subjects"
        :key="subj.id"
        :data-tour="index === 0 ? 'subject-card-first' : null"
      >
        <SubjectCard :subject="subj" @select="goToSubject" />
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════
         ABOUT — info singkat platform
         ═══════════════════════════════════════════════════════ -->
    <section class="section-about" data-tour="landing-about">
      <div class="about-card">
        <div class="about-icon">
          <q-icon name="auto_stories" size="32px" />
        </div>
        <div class="about-body">
          <h3 class="about-title">Tentang Platform</h3>
          <p class="about-desc">
            Platform ini dikembangkan sebagai media pembelajaran mandiri untuk siswa SMK. Setiap
            materi dilengkapi kuis diagnostik, ujian penguasaan, dan evaluasi akhir untuk memastikan
            pemahaman yang menyeluruh.
          </p>
          <div class="about-actions">
            <q-btn
              flat
              dense
              color="primary"
              icon="info"
              label="Selengkapnya tentang platform"
              @click="$router.push('/tentang')"
            />
            <q-btn
              flat
              dense
              color="primary"
              icon="help_outline"
              label="Pertanyaan umum"
              @click="$router.push('/faq')"
            />
          </div>
        </div>
      </div>
    </section>
  </q-page>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSubject } from '../composables/useSubject'
import { useLearningProgress } from '../composables/useLearningProgress'
import contentRepo from '../repositories/contentRepository'
import SubjectCard from '../components/landing/SubjectCard.vue'
import ContinueLearning from '../components/landing/ContinueLearning.vue'

const router = useRouter()

const { subjects } = useSubject()
const { globalProgress } = useLearningProgress()

// ═══ Computed stats ═══
const totalModules = computed(() =>
  subjects.value.reduce((sum, s) => sum + contentRepo.getModulesBySubject(s.id).length, 0),
)

const totalFinalQuestions = computed(() =>
  subjects.value.reduce((sum, s) => {
    const meta = contentRepo.getFinalTestMeta(s.id)
    return sum + (meta?.totalQuestions || 0)
  }, 0),
)

const hasProgress = computed(() => {
  return globalProgress.value.passedModules > 0
})

// ═══ Actions ═══
const subjectsSectionRef = ref(null)

function scrollToSubjects() {
  subjectsSectionRef.value?.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
  })
}

function goToSubject(subjectId) {
  router.push(`/subject/${subjectId}`)
}
</script>

<style scoped src="../css/pages/landing.scss"></style>
