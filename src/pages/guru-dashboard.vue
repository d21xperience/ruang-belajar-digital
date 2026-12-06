<route lang="json5">
{ meta: { requiresAuth: true, requiredRole: 'teacher' } }
</route>
<template>
  <q-page class="guru-page q-pa-md">

    <!-- ══════ TOPBAR ══════ -->
    <div class="row items-center justify-between q-mb-lg">
      <div class="row items-center">
        <q-btn flat dense icon="arrow_back" label="Kembali" @click="$router.push('/')" class="q-mr-md" />

        <!-- Subject Selector -->
        <div v-if="subjects.length > 0" class="row items-center">
          <span class="text-caption text-grey-7 q-mr-sm">Subject:</span>
          <q-btn-dropdown outline dense no-caps :label="activeSubject?.judul || 'Pilih'">
            <q-list>
              <q-item v-for="subj in subjects" :key="subj.id" clickable v-close-popup @click="selectSubject(subj.id)">
                <q-item-section>{{ subj.judul }}</q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>
        </div>
      </div>

      <div class="row q-gutter-sm">
        <!-- TOMBOL MASUK KE CONTENT BUILDER -->
        <q-btn v-if="myAssignments.length > 0" color="primary" unelevated icon="edit_document"
          label="Buat Materi & Soal" @click="goToContentBuilder" />

        <q-btn color="secondary" outline icon="upload_file" label="Import Progres" :loading="importing"
          @click="triggerImport" />
        <q-btn v-if="stats.total > 0" color="primary" outline icon="picture_as_pdf" label="Cetak PDF"
          @click="doExportPdf" />
        <q-btn color="negative" outline icon="logout" label="Logout" @click="confirmLogout" />

        <input ref="fileInputRef" type="file" accept=".json" multiple style="display: none"
          @change="handleImportFiles" />
      </div>
    </div>

    <h2 class="text-h4 q-mb-md">Dashboard Guru <span class="text-subtitle1 text-grey-7">· 👋Halo, {{
      currentUser?.nama.split(',')[0] }}</span></h2>

    <!-- ══════ EMPTY STATE / SEED DATA ══════ -->
    <q-banner v-if="myAssignments.length === 0" class="bg-orange-1 text-orange-9 q-mb-md rounded-borders">
      <div class="row items-center justify-between full-width">
        <div><q-icon name="warning" /> Anda belum ditugaskan ke kelas atau mata pelajaran apa pun.</div>
        <q-btn color="orange-9" outline dense label="Muat Data Demo" @click="seedMockData" icon="auto_awesome" />
      </div>
    </q-banner>

    <!-- ══════ MAIN DASHBOARD ══════ -->
    <template v-else-if="state.classes.length > 0">

      <!-- Class Selector -->
      <div class="row q-gutter-sm q-mb-md">
        <q-chip v-for="c in state.classes" :key="c.id" clickable :selected="c.id === state.activeClassId" color="white"
          text-color="primary" @click="setActiveClass(c.id)">
          <q-icon name="school" size="16px" class="q-mr-xs" />
          {{ c.nama }}
        </q-chip>
      </div>

      <!-- Komponen Analitik & Daftar Siswa -->
      <DashboardStats :stats="stats" :active-subject="activeSubject" :modules="modules" />
      <DashboardAnalytics :module-completion="moduleCompletion" :score-histogram="scoreHistogram" />
      <StudentList :sorted-students="sortedStudents" />

    </template>

    <!-- Komponen PDF (Tersembunyi) -->
    <DashboardPdf ref="pdfComponentRef" :exporting="exporting" :active-class="activeClass" :stats="stats"
      :sorted-students="sortedStudents" />
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { useGuruDashboardPage } from '../composables/useGuruDashboardPage'
import DashboardStats from '../components/guru/dashboard/DashboardStats.vue'
import DashboardAnalytics from '../components/guru/dashboard/DashboardAnalytics.vue'
import StudentList from '../components/guru/dashboard/StudentList.vue'
import DashboardPdf from '../components/guru/dashboard/DashboardPdf.vue'

const {
  currentUser, state, myAssignments, subjects, activeSubject, activeClass,
  modules, stats, moduleCompletion, scoreHistogram, sortedStudents,
  importing, exporting, fileInputRef,
  selectSubject, setActiveClass, goToContentBuilder, triggerImport,
  handleImportFiles, seedMockData, confirmLogout, exportReport
} = useGuruDashboardPage()

// Ref untuk menangkap elemen PDF dari dalam komponen DashboardPdf
const pdfComponentRef = ref(null)

function doExportPdf() {
  if (pdfComponentRef.value?.pdfRef) {
    exportReport(pdfComponentRef.value.pdfRef)
  }
}
</script>


<style scoped src="../css/pages/guru-dashboard.scss"></style>
