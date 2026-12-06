<template>
  <q-card flat bordered>
    <q-card-section class="row items-center justify-between bg-primary text-white">
      <div>
        <div class="text-h6">Manajemen Akun & Hak Akses (RBAC)</div>
        <div class="text-caption text-blue-1">Kelola kredensial login, role, dan reset password</div>
      </div>
    </q-card-section>

    <q-card-section>
      <q-markup-table flat bordered separator="horizontal">
        <thead class="bg-grey-2">
          <tr>
            <th class="text-left">Nama Pengguna</th>
            <th class="text-left">Username</th>
            <th class="text-center">Role (Akses)</th>
            <th class="text-center">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in users" :key="u.id">
            <td>
              <div class="text-weight-bold">{{ u.nama }}</div>
              <div class="text-caption text-grey-7" v-if="u.nis">NIS: {{ u.nis }}</div>
            </td>
            <td>{{ u.username }}</td>
            <td class="text-center">
              <!-- Dropdown untuk mengubah role (RBAC) -->
              <q-select v-model="u.role" :options="['admin', 'teacher', 'siswa']" dense outlined
                @update:model-value="(val) => changeRole(u, val)" />
            </td>
            <td class="text-center">
              <q-btn color="warning" text-color="dark" icon="lock_reset" label="Reset Password" size="sm" unelevated
                @click="confirmReset(u)" />
            </td>
          </tr>
        </tbody>
      </q-markup-table>
    </q-card-section>
  </q-card>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { masterDataRepo } from '../../../repositories/masterDataRepository'

const $q = useQuasar()
const users = ref([])

function loadUsers() {
  users.value = masterDataRepo.getAllUsers()
}

onMounted(loadUsers)

function confirmReset(user) {
  $q.dialog({
    title: 'Reset Password',
    message: `Reset password untuk akun "${user.nama}" (${user.username})? Password baru akan dibuat secara otomatis.`,
    cancel: { label: 'Batal', flat: true },
    ok: { label: 'Ya, Reset', color: 'warning', textColor: 'dark', unelevated: true },
  }).onOk(() => {
    // Lakukan reset
    const newPassword = masterDataRepo.resetPassword(user.id, user.role)
    loadUsers() // Refresh data jika diperlukan

    // Tampilkan dialog password baru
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
}
</script>
