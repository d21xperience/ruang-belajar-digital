<!-- src/components/guru/ClassManagerDialog.vue -->
<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="width: 100%; max-width: 450px; border-radius: 8px">
      <q-card-section class="row items-center q-pb-none bg-primary text-white">
        <div class="text-h6">{{ isEdit ? 'Edit Kelas' : 'Buat Kelas Baru' }}</div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>

      <q-card-section class="q-pt-md">
        <q-form @submit.prevent="onSubmit">
          <q-input v-model="form.nama" outlined dense label="Nama Kelas *" placeholder="Contoh: X TKJ 1" class="q-mb-md"
            :rules="[val => !!val || 'Nama kelas wajib diisi']" />

          <!-- Dropdown Wali Kelas -->
          <q-select v-model="form.waliKelas" :options="academicYears" outlined dense label="Wali Kelas" class="q-mb-lg"
            hint="Wali Kelas dapat diatur oleh sistem/backend nanti" />

          <div class="row justify-end q-gutter-sm">
            <q-btn flat label="Batal" v-close-popup color="grey-7" />
            <q-btn type="submit" :label="isEdit ? 'Simpan Perubahan' : 'Buat Kelas'" color="primary" unelevated
              :loading="loading" />
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: Boolean,
  isEdit: { type: Boolean, default: false },
  initialData: { type: Object, default: () => ({ nama: '', tahunAjaran: '' }) }
})

const emit = defineEmits(['update:modelValue', 'submit'])

const loading = ref(false)
const form = ref({ nama: '', waliKelas: '' })

// Opsi Tahun Ajaran (Bisa dipindah ke config/API nanti)
const academicYears = [
  'Bapak Budi', 'Ibu Budi', 'Paman Budi',
  // '2026/2027', '2027/2028', '2028/2029'
]

// Sinkronisasi data saat dialog dibuka
watch(() => props.modelValue, (val) => {
  if (val) {
    form.value = { ...props.initialData }
  }
})

function onSubmit() {
  if (!form.value.nama) return
  loading.value = true

  // Kirim data ke parent (admin-dashboard)
  emit('submit', { ...form.value })

  // Simulasi delay sedikit agar animasi tombol loading terlihat
  setTimeout(() => {
    loading.value = false
    emit('update:modelValue', false)
  }, 300)
}
</script>
