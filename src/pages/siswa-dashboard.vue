<template>
  <q-page class="q-pa-md bg-grey-1">
    <!-- Header Section (Mobile First) -->
    <div class="row q-col-gutter-md q-mb-lg">
      <div class="col-12 col-md-8">
        <q-card class="bg-primary text-white q-pa-md" style="border-radius: 12px">
          <div class="text-h6 text-weight-light">Selamat datang,</div>
          <div class="text-h5 text-weight-bold q-mb-md">{{ currentUser?.nama }}</div>

          <div class="row items-center q-gutter-x-md">
            <div class="text-center">
              <div class="text-h4 text-weight-bold text-amber">{{ totalXP }}</div>
              <div class="text-caption">Total XP</div>
            </div>
            <q-separator vertical dark color="white" class="q-mx-sm" />
            <div class="row q-gutter-sm">
              <q-chip v-for="badge in allBadges" :key="badge.id" :color="badge.color" text-color="white"
                :icon="badge.icon" dense>
                {{ badge.label }}
              </q-chip>
              <span v-if="allBadges.length === 0" class="text-caption text-italic">
                Belum ada badge. Ayo selesaikan materi!
              </span>
            </div>
          </div>
        </q-card>
      </div>
    </div>

    <div class="text-h6 q-mb-md text-weight-bold">Mata Pelajaran Saya</div>

    <!-- Loading & Error State -->
    <div v-if="loading" class="flex flex-center q-pa-lg">
      <q-spinner-dots color="primary" size="40px" />
    </div>
    <q-banner v-else-if="error" class="bg-red-1 text-red-8 rounded-borders">
      {{ error }}
      <template v-slot:action>
        <q-btn flat color="red-8" label="Coba Lagi" @click="reload" />
      </template>
    </q-banner>

    <!-- List Mapel (Mobile First: col-12, Desktop: col-6) -->
    <div v-else class="row q-col-gutter-md">
      <div v-for="subject in subjects" :key="subject.id" class="col-12 col-md-6">
        <q-card flat bordered class="q-pa-md" style="border-radius: 8px">
          <div class="row justify-between items-start q-mb-sm">
            <div>
              <div class="text-subtitle1 text-weight-bold text-primary">{{ subject.nama }}</div>
              <div class="text-caption text-grey-7">Kelas {{ subject.kelas }}</div>
            </div>
            <q-badge :color="subject.status.color" class="q-px-sm q-py-xs">
              {{ subject.status.label }}
            </q-badge>
          </div>

          <!-- Progress Bar -->
          <div class="q-mb-sm">
            <div class="row justify-between text-caption q-mb-xs">
              <span>Progres Materi</span>
              <span class="text-weight-bold">{{ subject.progress }}%</span>
            </div>
            <q-linear-progress :value="subject.progress / 100" color="primary" track-color="grey-3" rounded
              size="8px" />
          </div>

          <!-- Nilai & Ranking -->
          <div class="row q-col-gutter-sm q-mb-md bg-grey-2 q-pa-sm rounded-borders">
            <div class="col-4 text-center">
              <div class="text-caption text-grey-8">Pre-Test</div>
              <div class="text-subtitle1 text-weight-bold">{{ subject.preTestScore || '-' }}</div>
            </div>
            <div class="col-4 text-center" style="border-left: 1px solid #ddd; border-right: 1px solid #ddd">
              <div class="text-caption text-grey-8">Post-Test</div>
              <div class="text-subtitle1 text-weight-bold text-primary">{{ subject.postTestScore || '-' }}</div>
            </div>
            <div class="col-4 text-center">
              <div class="text-caption text-grey-8">Ranking</div>
              <div class="text-subtitle1 text-weight-bold text-orange">
                {{ subject.rank }} <span class="text-caption text-grey-7">/ {{ subject.totalStudents }}</span>
              </div>
            </div>
          </div>

          <q-btn unelevated color="primary" class="full-width text-weight-bold"
            :label="subject.progress === 0 ? 'Mulai Belajar' : 'Lanjutkan Belajar'" :to="`/subject/${subject.id}`" />
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { useStudentDashboard } from '../composables/useStudentDashboard'
import { useAuth } from '../composables/useAuth'

const { currentUser } = useAuth()
const { subjects, loading, error, totalXP, allBadges, reload } = useStudentDashboard()
</script>

<route lang="json5">
{
  meta: { requiresAuth: true, requiredRole: 'siswa' }
}
</route>
