<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="width: 100%; max-width: 500px; border-radius: 8px">
      <q-card-section class="row items-center q-pb-none">
        <div class="text-h6">Tambah Siswa ke Kelas</div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>

      <q-card-section>
        <q-banner class="bg-grey-2 text-grey-8 q-mb-md rounded-borders">
          Kelas: <b>{{ className }}</b>
        </q-banner>

        <q-tabs v-model="tab" dense class="text-grey" active-color="primary" indicator-color="primary" align="justify">
          <q-tab name="manual" icon="person_add" label="Manual" />
          <q-tab name="csv" icon="upload_file" label="Import CSV" />
        </q-tabs>

        <q-separator class="q-my-md" />

        <!-- TAB MANUAL -->
        <q-tab-panels v-model="tab" animated>
          <q-tab-panel name="manual" class="q-pa-none">
            <q-form @submit.prevent="submitManual">
              <q-input v-model="manualForm.nis" outlined dense label="NIS *" class="q-mb-sm"
                :rules="[val => !!val || 'Wajib diisi']" />
              <q-input v-model="manualForm.name" outlined dense label="Nama Lengkap *" class="q-mb-md"
                :rules="[val => !!val || 'Wajib diisi']" />

              <q-btn type="submit" color="primary" label="Tambahkan Siswa" class="full-width" unelevated
                :loading="loading" />
            </q-form>
          </q-tab-panel>

          <!-- TAB CSV -->
          <q-tab-panel name="csv" class="q-pa-none">
            <div class="text-caption text-grey-8 q-mb-sm">
              Format CSV yang didukung: <br>
              <code>NIS,Nama</code> atau <code>Nama,NIS</code>
            </div>
            <q-file v-model="csvFile" outlined dense label="Pilih File CSV" accept=".csv,text/csv" class="q-mb-md"
              @update:model-value="previewCsv">
              <template v-slot:prepend><q-icon name="attach_file" /></template>
            </q-file>

            <q-banner v-if="csvPreview.length > 0" class="bg-green-1 text-green-9 q-mb-md rounded-borders text-caption">
              Terbaca: <b>{{ csvPreview.length }} siswa</b> siap diimport.
            </q-banner>

            <q-btn color="primary" label="Import Data CSV" class="full-width" unelevated
              :disable="csvPreview.length === 0" :loading="loading" @click="submitCsv" />
          </q-tab-panel>
        </q-tab-panels>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import { parseStudentCsv } from '../../utils/csvParser'

const props = defineProps({
  modelValue: Boolean,
  classId: String,
  className: String
})

const emit = defineEmits(['update:modelValue', 'added'])

const $q = useQuasar()
const tab = ref('manual')
const loading = ref(false)

// State Manual
const manualForm = ref({ nis: '', name: '' })

// State CSV
const csvFile = ref(null)
const csvPreview = ref([])

function previewCsv(file) {
  if (!file) {
    csvPreview.value = []
    return
  }
  const reader = new FileReader()
  reader.onload = (e) => {
    const text = e.target.result
    csvPreview.value = parseStudentCsv(text)
  }
  reader.readAsText(file)
}

function submitManual() {
  if (!manualForm.value.nis || !manualForm.value.name) return

  loading.value = true
  emit('added', {
    type: 'manual',
    classId: props.classId,
    student: { ...manualForm.value }
  })

  // Reset
  manualForm.value = { nis: '', name: '' }
  loading.value = false
  emit('update:modelValue', false)

  $q.notify({ type: 'positive', message: 'Siswa berhasil ditambahkan.', position: 'top' })
}

function submitCsv() {
  if (csvPreview.value.length === 0) return

  loading.value = true
  emit('added', {
    type: 'csv',
    classId: props.classId,
    students: [...csvPreview.value]
  })

  // Reset
  csvFile.value = null
  csvPreview.value = []
  loading.value = false
  emit('update:modelValue', false)
}
</script>
