<route lang="json5">
{
  meta: { requiresAuth: true, requiredRole: 'admin' }
}
</route>

<template>
  <q-page class="q-pa-md bg-grey-1">
    <!-- Header dengan Pemilih Konteks Global -->
    <div class="row items-center justify-between q-mb-lg">
      <div>
        <div class="text-h4 text-weight-bold text-primary">Manajemen Data Master</div>
        <div class="text-subtitle1 text-grey-7">Kelola master data dan relasi pembelajaran</div>
      </div>

      <div class="row q-gutter-md items-center">
        <!-- TOMBOL MENUJU MANAJEMEN AKUN -->
        <q-btn color="primary" outline icon="manage_accounts" label="Manajemen Akun & RBAC" to="/admin/users" />

        <q-card flat bordered class="bg-white q-pa-sm row q-gutter-sm items-center">
          <q-icon name="calendar_month" color="primary" size="md" />
          <q-select v-model="activeYear" :options="academicYears" label="Tahun Ajaran" outlined dense
            style="min-width: 140px" />
          <q-select v-model="activeSemester" :options="['Ganjil', 'Genap']" label="Semester" outlined dense
            style="min-width: 120px" />
        </q-card>
      </div>
    </div>

    <!-- TABS NAVIGASI -->
    <q-tabs v-model="tab" class="text-primary q-mb-md bg-white shadow-1 rounded-borders" align="left"
      active-color="primary" indicator-color="primary">
      <q-tab name="guru" icon="person" label="Data Guru" />
      <q-tab name="siswa" icon="people" label="Data Siswa" />
      <q-tab name="mapel" icon="book" label="Mata Pelajaran" />
      <q-tab name="kelas" icon="school" label="Data Kelas" />
      <q-tab name="penugasan" icon="assignment_ind" label="Penugasan Mengajar" />
    </q-tabs>

    <!-- KONTEN TAB DINAMIS -->
    <q-tab-panels v-model="tab" animated class="bg-transparent">
      <q-tab-panel name="guru" class="q-pa-none">
        <TeacherTab />
      </q-tab-panel>

      <q-tab-panel name="siswa" class="q-pa-none">
        <StudentTab />
      </q-tab-panel>

      <q-tab-panel name="mapel" class="q-pa-none">
        <SubjectTab />
      </q-tab-panel>

      <q-tab-panel name="kelas" class="q-pa-none">
        <!-- Passing Global Context ke Child -->
        <ClassTab :active-year="activeYear" :active-semester="activeSemester" />
      </q-tab-panel>

      <q-tab-panel name="penugasan" class="q-pa-none">
        <!-- Passing Global Context ke Child -->
        <AssignmentTab :active-year="activeYear" :active-semester="activeSemester" />
      </q-tab-panel>
    </q-tab-panels>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import TeacherTab from '@/components/admin/tabs/TeacherTab.vue'
import StudentTab from '@/components/admin/tabs/StudentTab.vue'
import SubjectTab from '@/components/admin/tabs/SubjectTab.vue'
import ClassTab from '@/components/admin/tabs/ClassTab.vue'
import AssignmentTab from '@/components/admin/tabs/AssignmentTab.vue'

const tab = ref('guru')
const academicYears = ['2023/2024', '2024/2025', '2025/2026', '2026/2027', '2027/2028']
const activeYear = ref('2026/2027')
const activeSemester = ref('Ganjil')
</script>
