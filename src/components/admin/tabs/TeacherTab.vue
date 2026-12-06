<template>
  <q-card flat bordered>
    <q-card-section class="row items-center justify-between bg-primary text-white">
      <div class="text-h6">Daftar Guru</div>
      <q-btn unelevated color="amber" text-color="dark" icon="add" label="Tambah Guru" @click="dialogOpen = true" />
    </q-card-section>
    <q-card-section>
      <q-markup-table flat bordered>
        <thead class="bg-grey-2">
          <tr>
            <th class="text-left">Nama Guru</th>
            <th class="text-left">Username</th>
            <th class="text-left">Role</th>
            <th class="text-center">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in teachers" :key="t.id">
            <td class="text-weight-bold">{{ t.nama }}</td>
            <td>{{ t.username }}</td>
            <td><q-badge color="primary">{{ t.role }}</q-badge></td>
            <td class="text-center">
              <q-btn flat round color="negative" icon="delete" size="sm" @click="deleteTeacher(t)" />
            </td>
          </tr>
          <tr v-if="teachers.length === 0">
            <td colspan="4" class="text-center text-grey-6">Belum ada data guru.</td>
          </tr>
        </tbody>
      </q-markup-table>
    </q-card-section>

    <MasterDataFormDialog v-model="dialogOpen" title="Guru" :fields="[
      { key: 'nama', label: 'Nama Lengkap (beserta gelar)' },
      { key: 'username', label: 'Username (untuk login)' }
    ]" @submit-manual="handleAdd" @submit-csv="handleBulk" />
  </q-card>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { masterDataRepo } from '../../../repositories/masterDataRepository'
import MasterDataFormDialog from '../MasterDataFormDialog.vue'

const $q = useQuasar()
const teachers = ref([])
const dialogOpen = ref(false)

function loadData() {
  teachers.value = masterDataRepo.getTeachers()
}

onMounted(loadData)

function handleAdd(data) {
  masterDataRepo.addTeacher(data)
  loadData()
  $q.notify({ type: 'positive', message: 'Guru berhasil ditambahkan.', position: 'top' })
}

function handleBulk(dataArray) {
  const count = masterDataRepo.addTeachersBulk(dataArray)
  loadData()
  $q.notify({ type: 'positive', message: `${count} data guru berhasil diimport.`, position: 'top' })
}

function deleteTeacher(teacher) {
  $q.dialog({
    title: 'Hapus Guru',
    message: `Yakin menghapus data guru "${teacher.nama}"?`,
    cancel: { label: 'Batal', flat: true },
    ok: { label: 'Hapus', color: 'negative', unelevated: true },
  }).onOk(() => {
    masterDataRepo.deleteTeacher(teacher.id)
    loadData()
    $q.notify({ type: 'info', message: 'Data guru dihapus.', position: 'top' })
  })
}
</script>
