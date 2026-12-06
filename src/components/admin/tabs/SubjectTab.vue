<!-- src/components/admin/tabs/StudentTab.vue -->
<template>
  <q-card flat bordered>
    <q-card-section class="row items-center justify-between bg-primary text-white">
      <div class="text-h6">Daftar Siswa</div>
      <q-btn unelevated color="amber" text-color="dark" icon="add" label="Tambah Siswa" @click="showNotifDev" />
    </q-card-section>
    <q-card-section>
      <div class="text-center text-grey-6 q-pa-lg">Modul Siswa siap diimplementasikan menggunakan MasterDataFormDialog.
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup>
import { useQuasar } from 'quasar'
const $q = useQuasar()
function showNotifDev() {
  $q.notify({ type: 'info', message: 'Implementasi mengikuti pola TeacherTab.', position: 'top' })
}
</script>
