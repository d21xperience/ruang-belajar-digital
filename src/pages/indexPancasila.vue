<template>
  <q-page class="ppkn-page bg-paper">
    <!-- HERO -->
    <section class="hero" data-tour="hero">
      <div class="hero-inner">
        <div class="hero-content">
          <div class="eyebrow-tech">Pendidikan Pancasila · Kelas X SMK</div>
          <h1 class="hero-title">Ruang Belajar Profil Pelajar Pancasila</h1>
          <p class="hero-desc">
            Selamat datang di Modul Pembelajaran Interaktif. Setiap modul: Free Test → Materi → Post
            Test (KKM {{ passingScore }}). Lulus KKM untuk membuka modul berikutnya.
          </p>
          <div class="hero-actions">
            <q-btn
              class="btn-primary-tech"
              unelevated
              :label="nextActionLabel"
              icon="collections_bookmark"
              @click="goToNextModule"
            />
            <q-btn
              class="btn-ghost-tech"
              outline
              label="Analitik"
              icon="insights"
              @click="$router.push('/analitik')"
            />
            <q-btn
              class="btn-ghost-tech"
              outline
              label="Profil Guru"
              icon="account_circle"
              @click="$router.push('/tentang')"
            />
          </div>
        </div>

        <div data-tour="progress">
          <ProgressSummary
            :progress="globalProgress"
            :modules="orderedModules"
            :module-status="moduleStatus"
          />
        </div>
      </div>
    </section>

    <!-- FINAL TEST CARD (jika terbuka) -->
    <section v-if="finalTestUnlocked" class="final-section">
      <q-card flat bordered class="final-card">
        <div class="final-card__left">
          <div class="mono-tag">EVALUASI AKHIR</div>
          <h2 class="final-card__title">Final Test — 35 Soal</h2>
          <p class="final-card__desc">
            Semua modul telah lulus KKM. Saatnya mengukur capaian akhir Anda mencakup seluruh materi
            lima modul.
          </p>
          <div v-if="finalTestState.bestScore > 0" class="final-card__best">
            Skor terbaik: <b>{{ finalTestState.bestScore }}</b> · Percobaan:
            <b>{{ finalTestState.attempts }}</b>
          </div>
        </div>
        <div class="final-card__right">
          <q-btn
            class="btn-primary-tech"
            unelevated
            :label="finalTestState.attempts > 0 ? 'Ulangi Final Test' : 'Mulai Final Test'"
            icon="flag"
            @click="$router.push('/final-test')"
          />
        </div>
      </q-card>
    </section>

    <!-- DAFTAR MODUL -->
    <section class="materi-section" data-tour="modules">
      <div class="section-header">
        <h2 class="section-title">Daftar Modul</h2>
        <p class="section-subtitle">Urut sesuai tahapan belajar</p>
      </div>

      <div class="module-list">
        <div v-for="(mod, index) in orderedModules" :key="mod.id" class="module-row">
          <div class="module-node-col">
            <div class="module-node" :class="`module-node--${moduleStatus(mod.id)}`">
              <q-icon v-if="moduleStatus(mod.id) === 'passed'" name="check" size="18px" />
              <q-icon v-else-if="moduleStatus(mod.id) === 'locked'" name="lock" size="16px" />
              <span v-else class="mono-tag">{{ String(index + 1).padStart(2, '0') }}</span>
            </div>
            <div v-if="index < orderedModules.length - 1" class="module-connector" />
          </div>

          <q-card flat bordered class="module-card" :class="`module-card--${moduleStatus(mod.id)}`">
            <div class="module-card-head">
              <span class="module-number mono-tag"
                >MODUL {{ String(index + 1).padStart(2, '0') }}</span
              >
              <span class="status-pill" :class="`status-pill--${moduleStatus(mod.id)}`">
                {{ statusLabel(mod.id) }}
              </span>
            </div>
            <h3 class="module-title">{{ mod.judul }}</h3>
            <p class="module-desc">{{ mod.deskripsi }}</p>

            <div v-if="moduleStatus(mod.id) === 'locked'" class="module-lock-note">
              Selesaikan modul sebelumnya dengan nilai ≥ KKM {{ passingScore }} untuk membuka modul
              ini.
            </div>

            <q-btn
              v-else
              class="module-btn"
              :class="moduleStatus(mod.id) === 'passed' ? 'btn-ghost-tech' : 'btn-primary-tech'"
              unelevated
              :outline="moduleStatus(mod.id) === 'passed'"
              :label="buttonLabel(mod.id)"
              icon-right="chevron_right"
              @click="bukaMateri(mod.id)"
            />
          </q-card>
        </div>
      </div>
    </section>

    <!-- RESET PROGRES (disembunyikan di balik expand) -->
    <section class="reset-section">
      <q-expansion-item
        icon="settings"
        label="Pengaturan Lanjutan"
        caption="Reset progres belajar"
        header-class="text-grey-7"
      >
        <div class="reset-content">
          <p class="reset-warning">
            Menghapus seluruh progres pembelajaran (semua modul, attempt, dan skor) dan
            mengembalikan aplikasi ke kondisi awal.
          </p>
          <q-btn
            outline
            color="negative"
            label="Reset Progres"
            icon="delete_forever"
            @click="confirmReset"
          />
        </div>
      </q-expansion-item>
    </section>
  </q-page>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import LEARNING_CONFIG from '../config/learning.js'
import { useLearningProgress } from '../composables/useLearningProgress'
import ProgressSummary from '../components/ProgressSummary.vue'

const router = useRouter()
const $q = useQuasar()
const passingScore = LEARNING_CONFIG.passingScore

const {
  orderedModules,
  globalProgress,
  finalTestUnlocked,
  finalTestState,
  moduleStatus,
  isUnlocked,
  resetProgress,
  refresh,
} = useLearningProgress()

onMounted(refresh)

function statusLabel(moduleId) {
  const s = moduleStatus(moduleId)
  return {
    passed: '✓ Lulus KKM',
    active: '▶ Sedang Belajar',
    available: '○ Belum Mulai',
    locked: '🔒 Terkunci',
  }[s]
}

function buttonLabel(moduleId) {
  const s = moduleStatus(moduleId)
  if (s === 'passed') return 'Tinjau Ulang'
  if (s === 'active') return 'Lanjutkan Belajar'
  return 'Mulai Belajar'
}

function bukaMateri(moduleId) {
  if (!isUnlocked(moduleId)) return
  router.push(`/materi/${moduleId}`)
}

const nextActionLabel = computed(() => {
  if (finalTestUnlocked.value) return 'Ke Final Test'
  const active = orderedModules.value.find(
    (m) => moduleStatus(m.id) === 'active' || moduleStatus(m.id) === 'available',
  )
  return active ? 'Lanjutkan Belajar' : 'Lihat Modul'
})

function goToNextModule() {
  if (finalTestUnlocked.value) {
    router.push('/final-test')
    return
  }
  const active = orderedModules.value.find(
    (m) => moduleStatus(m.id) === 'active' || moduleStatus(m.id) === 'available',
  )
  if (active) router.push(`/materi/${active.id}`)
}

function confirmReset() {
  $q.dialog({
    title: 'Reset Progres',
    message:
      'Apakah Anda yakin ingin menghapus seluruh progres pembelajaran? Tindakan ini tidak dapat dibatalkan.',
    cancel: { label: 'Batal', flat: true },
    ok: { label: 'Ya, Reset', color: 'negative', unelevated: true },
    persistent: true,
  }).onOk(() => {
    resetProgress()
    $q.notify({ type: 'positive', message: 'Progres berhasil direset.', position: 'top' })
  })
}
</script>


<style scoped src="../css/pages/indexPancasila.scss"></style>
