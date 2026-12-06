<template>
  <q-page class="analitik-page">
    <!-- ═══════════════════════════════════════════════════════
         ANALYTICS DASHBOARD (visible)
         ═══════════════════════════════════════════════════════ -->
    <div class="analitik-wrap no-print">
      <!-- Topbar -->
      <div class="page-topbar">
        <q-btn flat dense icon="arrow_back" label="Kembali ke Beranda" @click="$router.push('/')" />
        <div class="topbar-actions">
          <q-btn
            class="btn-ghost-tech"
            outline
            icon="share"
            label="Bagikan ke Guru"
            :disable="!hasAnyData"
            @click="shareDialogOpen = true"
          />
          <q-btn
            class="btn-primary-tech"
            unelevated
            icon="picture_as_pdf"
            label="Export Laporan PDF"
            :disable="!hasAnyData"
            @click="exportReport"
          />
        </div>
      </div>

      <h1 class="page-title">Analitik Hasil Belajar</h1>
      <p class="page-subtitle">
        Pantau perkembangan skor, penguasaan materi, dan aktivitas belajar Anda.
      </p>

      <!-- Empty state -->
      <q-card v-if="!hasAnyData" flat bordered class="empty-card">
        <q-icon name="insights" size="48px" color="grey-5" />
        <h2 class="empty-title">Belum ada data untuk dianalisis</h2>
        <p class="empty-desc">
          Kerjakan Free Test atau Post Test terlebih dahulu untuk melihat grafik perkembangan dan
          analisis penguasaan materi.
        </p>
        <q-btn
          class="btn-primary-tech"
          unelevated
          icon="school"
          label="Mulai Belajar"
          @click="$router.push('/')"
        />
      </q-card>

      <template v-else>
        <!-- ══════════ STATS CARDS ══════════ -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-label">TOTAL PERCOBAAN</div>
            <div class="stat-value">{{ overall.count }}</div>
            <div class="stat-caption">Free + Post + Final</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">RATA-RATA SKOR</div>
            <div class="stat-value">{{ overall.avg }}</div>
            <div class="stat-caption">dari seluruh tes</div>
          </div>
          <div class="stat-card stat-card--highlight">
            <div class="stat-label">SKOR TERBAIK</div>
            <div class="stat-value">{{ overall.best }}</div>
            <div class="stat-caption">dari seluruh tes</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">MODUL SELESAI</div>
            <div class="stat-value">
              {{ globalProgress.passedModules
              }}<span class="stat-unit">/{{ globalProgress.totalModules }}</span>
            </div>
            <div class="stat-caption">{{ globalProgress.percent }}% progres</div>
          </div>
        </div>

        <!-- ══════════ PROGRESS CHART ══════════ -->
        <q-card flat bordered class="analytics-card">
          <div class="card-head">
            <h2 class="card-title">Perkembangan Skor Post Test</h2>
            <p class="card-subtitle">
              Setiap titik = 1 percobaan Post Test. Garis putus-putus = KKM.
            </p>
          </div>
          <ProgressChart :series="scoreProgression" :passing-score="passingScore" />
        </q-card>

        <!-- ══════════ MASTERY PER MODUL ══════════ -->
        <q-card flat bordered class="analytics-card">
          <div class="card-head">
            <h2 class="card-title">Penguasaan per Modul</h2>
            <p class="card-subtitle">Berdasarkan rata-rata skor Post Test tiap modul.</p>
          </div>
          <MasteryBars :items="moduleMastery" />

          <div
            v-if="weakestModules.length && weakestModules[0].percent < 100"
            class="recommendation"
          >
            <div class="rec-label">📌 REKOMENDASI</div>
            <p>
              Modul yang perlu ditingkatkan:
              <b>{{ weakestModules.map((m) => m.label).join(', ') }}</b
              >. Tinjau ulang materi dan kerjakan Post Test lagi.
            </p>
          </div>
        </q-card>

        <!-- ══════════ FINAL TEST STATS ══════════ -->
        <q-card v-if="finalTest.attempts > 0" flat bordered class="analytics-card">
          <div class="card-head">
            <h2 class="card-title">Final Test</h2>
          </div>
          <div class="final-stats">
            <div class="final-stat">
              <span class="stat-label">PERCOBAAN</span>
              <span class="stat-value stat-value--sm">{{ finalTest.attempts }}</span>
            </div>
            <div class="final-stat">
              <span class="stat-label">SKOR TERBAIK</span>
              <span class="stat-value stat-value--sm">{{ finalTest.bestScore }}</span>
            </div>
            <div class="final-stat">
              <span class="stat-label">STATUS</span>
              <span
                class="final-status"
                :class="finalTest.completed ? 'final-status--passed' : 'final-status--pending'"
              >
                {{ finalTest.completed ? '✓ Lulus' : 'Belum Lulus' }}
              </span>
            </div>
          </div>
          <div v-if="finalTest.history.length > 1" class="final-history">
            <div class="mono-tag">HISTORI SKOR</div>
            <div class="history-chips">
              <span v-for="(s, i) in finalTest.history" :key="i" class="history-chip">
                #{{ i + 1 }}: <b>{{ s }}</b>
              </span>
            </div>
          </div>
        </q-card>

        <!-- ══════════ TIMELINE ══════════ -->
        <q-card flat bordered class="analytics-card">
          <div class="card-head">
            <h2 class="card-title">Aktivitas Terbaru</h2>
            <p class="card-subtitle">20 percobaan terakhir.</p>
          </div>
          <div class="timeline">
            <div v-for="(t, i) in timeline" :key="i" class="timeline-item">
              <div
                class="timeline-dot"
                :class="{
                  'timeline-dot--passed': t.passed,
                  'timeline-dot--failed': t.passed === false,
                }"
              />
              <div class="timeline-body">
                <div class="timeline-label">{{ t.label }}</div>
                <div class="timeline-meta">
                  Skor: <b>{{ t.score }}</b> ·
                  {{ formatDate(t.at) }}
                </div>
              </div>
              <div
                class="timeline-score"
                :class="t.passed ? 'timeline-score--passed' : 'timeline-score--failed'"
              >
                {{ t.score }}
              </div>
            </div>
          </div>
        </q-card>

        <!-- ══════════ RESET (di balik expand) ══════════ -->
        <q-expansion-item
          icon="settings"
          label="Pengaturan Lanjutan"
          caption="Reset seluruh progres belajar"
          class="reset-expand"
        >
          <div class="reset-content">
            <p class="reset-warning">
              Menghapus seluruh progres (semua modul, attempt, dan skor) dan mengembalikan aplikasi
              ke kondisi awal.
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
      </template>
    </div>

    <!-- ═══════════════════════════════════════════════════════
         PDF REPORT TARGET — Teleport ke body
         ═══════════════════════════════════════════════════════ -->
    <Teleport to="body">
      <div v-if="exporting" ref="pdfTargetRef" class="analitik-pdf-target">
        <!-- Header -->
        <div class="pdf-header">
          <div class="pdf-brand">E-Modul PPKn · Laporan Analitik</div>
          <h1 class="pdf-title">Laporan Hasil Belajar</h1>
          <div class="pdf-meta">Dicetak: {{ currentDateLabel }}</div>
        </div>

        <!-- Ringkasan -->
        <h2 class="pdf-section-title">Ringkasan</h2>
        <table class="pdf-table">
          <tbody>
            <tr>
              <td>Total percobaan</td>
              <td>
                <b>{{ overall.count }}</b>
              </td>
            </tr>
            <tr>
              <td>Rata-rata skor</td>
              <td>
                <b>{{ overall.avg }}</b>
              </td>
            </tr>
            <tr>
              <td>Skor terbaik</td>
              <td>
                <b>{{ overall.best }}</b>
              </td>
            </tr>
            <tr>
              <td>Modul selesai</td>
              <td>
                <b>{{ globalProgress.passedModules }} / {{ globalProgress.totalModules }}</b> ({{
                  globalProgress.percent
                }}%)
              </td>
            </tr>
            <tr v-if="finalTest.attempts > 0">
              <td>Final Test</td>
              <td>
                <b>{{ finalTest.bestScore }}</b> ({{ finalTest.attempts }}× percobaan)
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Penguasaan per modul -->
        <h2 class="pdf-section-title">Penguasaan per Modul</h2>
        <table class="pdf-table">
          <thead>
            <tr>
              <th>Modul</th>
              <th>Rata-rata</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="m in moduleMastery" :key="m.moduleId">
              <td>{{ m.label }}</td>
              <td>{{ m.avgScore }} / 100</td>
              <td>
                <span v-if="m.passed">✓ Lulus</span>
                <span v-else>Belum Lulus</span>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Rekomendasi -->
        <div v-if="weakestModules.length && weakestModules[0].percent < 100" class="pdf-callout">
          <h3>📌 Rekomendasi</h3>
          <p>
            Modul yang perlu ditingkatkan:
            <b>{{ weakestModules.map((m) => m.label).join(', ') }}</b
            >.
          </p>
        </div>

        <!-- Riwayat Post Test per modul -->
        <h2 class="pdf-section-title">Riwayat Skor Post Test</h2>
        <table class="pdf-table">
          <thead>
            <tr>
              <th>Modul</th>
              <th>Urutan skor (percobaan)</th>
              <th>Terbaik</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in scoreProgression" :key="s.moduleId">
              <td>{{ s.label }}</td>
              <td class="mono">{{ s.scores.join(' → ') }}</td>
              <td>
                <b>{{ s.best }}</b>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Footer -->
        <div class="pdf-footer">
          E-Modul Pendidikan Pancasila · Kelas X SMK · SMK Pasundan Jatinangor
        </div>
      </div>
    </Teleport>

    <!-- Loading overlay -->
    <Teleport to="body">
      <div v-if="exporting" class="analitik-loading no-print">
        <q-spinner-dots size="48px" color="primary" />
        <div class="loading-text">Menyiapkan laporan…</div>
        <div class="loading-sub">Dialog print akan segera terbuka</div>
      </div>
    </Teleport>

    <ShareDialog v-model="shareDialogOpen" />
  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import { useLearningProgress } from '../composables/useLearningProgress'
import { useLearningAnalytics } from '../composables/useLearningAnalytics'
import { usePdfExport } from '../composables/usePdfExport'
import LEARNING_CONFIG from '../config/learning.js'
import ProgressChart from '../components/analytics/ProgressChart.vue'
import MasteryBars from '../components/analytics/MasteryBars.vue'
import ShareDialog from '../components/analytics/ShareDialog.vue'

const $q = useQuasar()
const passingScore = LEARNING_CONFIG.passingScore
const shareDialogOpen = ref(false)

const { state, globalProgress, resetProgress } = useLearningProgress()
const analytics = useLearningAnalytics(state)
const { exporting, exportElementToPdf } = usePdfExport()

const pdfTargetRef = ref(null)

const { overall, scoreProgression, finalTest, timeline, moduleMastery, weakestModules } = analytics

// ══════ Computed ══════
const hasAnyData = computed(() => {
  return state.value?.attempts?.length > 0 || globalProgress.value.passedModules > 0
})

const currentDateLabel = computed(() => {
  const d = new Date()
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
  const months = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ]
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`
})

// ══════ Actions ══════
async function exportReport() {
  exporting.value = true
  // Tunggu render target
  await new Promise((r) => setTimeout(r, 300))
  try {
    await exportElementToPdf(pdfTargetRef.value, {
      filename: `laporan-analitik-ppkn-${new Date().toISOString().slice(0, 10)}`,
    })
  } catch (err) {
    console.error('[Analytics PDF] Error:', err)
    $q.notify({
      type: 'negative',
      message: `Gagal export laporan: ${err.message}`,
      position: 'top',
    })
  } finally {
    await new Promise((r) => setTimeout(r, 150))
    exporting.value = false
  }
}

function formatDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yyyy = d.getFullYear()
  const hh = String(d.getHours()).padStart(2, '0')
  const mi = String(d.getMinutes()).padStart(2, '0')
  return `${dd}/${mm}/${yyyy} ${hh}:${mi}`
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


<style scoped src="../css/pages/analitik.scss"></style>
