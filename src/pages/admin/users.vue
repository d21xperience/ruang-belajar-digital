<!-- src/pages/admin/users.vue -->
<route lang="json5">
{
  meta: { requiresAuth: true, requiredRole: 'admin' }
}
</route>

<template>
  <q-page class="q-pa-md bg-grey-1">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-lg">
      <div>
        <div class="text-h4 text-weight-bold text-primary">Manajemen Akun & Hak Akses</div>
        <div class="text-subtitle1 text-grey-7">Kelola kredensial login, role, dan reset password</div>
      </div>
      <q-btn flat color="primary" icon="arrow_back" label="Kembali ke Dashboard" to="/admin-dashboard" />
    </div>

    <q-card flat bordered>
      <q-card-section class="q-pb-none">
        <!-- Sub-Tabs untuk memisahkan Guru/Admin dan Siswa -->
        <q-tabs v-model="filterRole" dense class="text-grey" active-color="primary" indicator-color="primary"
          align="left">
          <q-tab name="guru" icon="person" label="Guru & Admin" />
          <q-tab name="siswa" icon="people" label="Siswa" />
        </q-tabs>
      </q-card-section>

      <q-table :rows="filteredUsers" :columns="columns" row-key="id" flat bordered :pagination="{ rowsPerPage: 10 }"
        :filter="search">
        <!-- Slot Top: Search Bar -->
        <template v-slot:top-right>
          <q-input v-model="search" outlined dense debounce="300" placeholder="Cari nama atau username..."
            class="q-mr-md" style="min-width: 250px">
            <template v-slot:append>
              <q-icon name="search" />
            </template>
          </q-input>
        </template>

        <!-- Slot Body Cell: Kustomisasi Tampilan Kolom -->
        <template v-slot:body-cell-role="props">
          <q-td :props="props">
            <q-select v-model="props.row.role" :options="['admin', 'teacher', 'siswa']" dense outlined
              @update:model-value="(val) => changeRole(props.row, val)" />
          </q-td>
        </template>

        <template v-slot:body-cell-actions="props">
          <q-td :props="props" class="text-center">
            <q-btn color="warning" text-color="dark" icon="lock_reset" label="Reset Password" size="sm" unelevated
              @click="confirmReset(props.row)" />
          </q-td>
        </template>
      </q-table>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { masterDataRepo } from '../../repositories/masterDataRepository'

const $q = useQuasar()
const users = ref([])
const filterRole = ref('guru') // Default tab: Guru
const search = ref('')

const columns = [
  { name: 'nama', label: 'Nama Pengguna', field: 'nama', align: 'left', sortable: true },
  { name: 'username', label: 'Username', field: 'username', align: 'left', sortable: true },
  { name: 'role', label: 'Role (Akses)', field: 'role', align: 'center' },
  { name: 'actions', label: 'Aksi', field: 'actions', align: 'center' }
]

function loadUsers() {
  users.value = masterDataRepo.getAllUsers()
}

onMounted(loadUsers)

// Filter data berdasarkan sub-tab yang dipilih
const filteredUsers = computed(() => {
  if (filterRole.value === 'guru') {
    return users.value.filter(u => u.role === 'admin' || u.role === 'teacher')
  }
  return users.value.filter(u => u.role === 'siswa')
})

function confirmReset(user) {
  $q.dialog({
    title: 'Reset Password',
    message: `Reset password untuk akun "${user.nama}" (${user.username})?`,
    cancel: { label: 'Batal', flat: true },
    ok: { label: 'Ya, Reset', color: 'warning', textColor: 'dark', unelevated: true },
  }).onOk(() => {
    const newPassword = masterDataRepo.resetPassword(user.id, user.role)
    loadUsers()

    $q.dialog({
      title: 'Password Berhasil Direset',
      message: `
        <div class="text-center q-pa-md">
          <div class="text-caption text-grey-7 q-mb-sm">Password baru untuk <b>${user.username}</b>:</div>
          <div class="text-h5 text-weight-bold bg-grey-2 q-pa-sm rounded-borders">${newPassword}</div>
          <div class="text-caption text-negative q-mt-md">Harap catat dan beritahu pengguna segera!</div>
        </div>
      `,
      html: true,
      ok: { label: 'Selesai', color: 'primary', unelevated: true }
    })
  })
}

function changeRole(user, newRole) {
  masterDataRepo.updateUserRole(user.id, user.type, newRole)
  $q.notify({
    type: 'positive',
    message: `Role ${user.nama} berhasil diubah menjadi ${newRole}.`,
    position: 'top'
  })
  loadUsers() // Refresh agar data pindah tab jika perlu
}
</script>
