<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="width: 100%; max-width: 500px; border-radius: 8px">
      <q-card-section class="row items-center q-pb-none bg-primary text-white">
        <div class="text-h6">Tambah {{ title }}</div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>

      <q-card-section class="q-pt-md">
        <q-tabs v-model="tab" dense class="text-grey" active-color="primary" indicator-color="primary" align="justify">
          <q-tab name="manual" icon="edit" label="Input Manual" />
          <q-tab name="csv" icon="upload_file" label="Import CSV" />
        </q-tabs>

        <q-separator class="q-my-md" />

        <q-tab-panels v-model="tab" animated>
          <!-- TAB MANUAL -->
          <q-tab-panel name="manual" class="q-pa-none">
            <q-form @submit.prevent="submitManual">
              <q-input v-for="field in fields" :key="field.key" v-model="formData[field.key]" outlined dense
                :label="field.label + ' *'" :type="field.type || 'text'" class="q-mb-sm"
                :rules="[val => !!val || field.label + ' wajib diisi']" />
              <q-btn type="submit" color="primary" label="Simpan Data" class="full-width q-mt-md" unelevated />
            </q-form>
          </q-tab-panel>

          <!-- TAB CSV -->
          <q-tab-panel name="csv" class="q-pa-none">
            <div class="text-caption text-grey-8 q-mb-sm bg-grey-2 q-pa-sm rounded-borders">
              <b>Format CSV (tanpa header):</b><br>
              {{fields.map(f => f.label).join(', ')}}
            </div>

            <q-file v-model="csvFile" outlined dense label="Pilih File CSV" accept=".csv" class="q-mb-md"
              @update:model-value="previewCsv">
              <template v-slot:prepend><q-icon name="attach_file" /></template>
            </q-file>

            <q-banner v-if="csvPreview.length > 0" class="bg-green-1 text-green-9 q-mb-md rounded-borders text-caption">
              Terbaca: <b>{{ csvPreview.length }} baris data</b> siap diimport.
            </q-banner>

            <q-btn color="primary" label="Import Data CSV" class="full-width" unelevated
              :disable="csvPreview.length === 0" @click="submitCsv" />
          </q-tab-panel>
        </q-tab-panels>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { parseGenericCsv } from '../../utils/csvParser'

const props = defineProps({
  modelValue: Boolean,
  title: { type: String, default: 'Data' },
  fields: { type: Array, required: true } // ex: [{ key: 'nama', label: 'Nama Lengkap' }]
})

const emit = defineEmits(['update:modelValue', 'submit-manual', 'submit-csv'])

const tab = ref('manual')
const formData = ref({})
const csvFile = ref(null)
const csvPreview = ref([])

// Reset form saat dialog dibuka
watch(() => props.modelValue, (val) => {
  if (val) {
    formData.value = {}
    props.fields.forEach(f => formData.value[f.key] = '')
    csvFile.value = null
    csvPreview.value = []
    tab.value = 'manual'
  }
})

function previewCsv(file) {
  if (!file) return
  const reader = new FileReader()
  reader.onload = (e) => {
    const keys = props.fields.map(f => f.key)
    csvPreview.value = parseGenericCsv(e.target.result, keys)
  }
  reader.readAsText(file)
}

function submitManual() {
  emit('submit-manual', { ...formData.value })
  emit('update:modelValue', false)
}

function submitCsv() {
  emit('submit-csv', [...csvPreview.value])
  emit('update:modelValue', false)
}
</script>
