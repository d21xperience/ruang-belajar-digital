<template>
  <q-card flat bordered class="q-mt-lg">
    <q-card-section class="row items-center q-pb-none">
      <div class="text-h6">Progres Siswa — Kelas {{ className }}</div>
      <q-space />
      <q-spinner v-if="loading" color="primary" size="1.5em" />
    </q-card-section>

    <q-card-section>
      <q-banner v-if="students.length === 0" class="bg-grey-2 text-grey-8 rounded-borders text-center">
        <q-icon name="info" class="q-mr-sm" />
        Belum ada data siswa untuk kelas ini.
      </q-banner>

      <q-markup-table v-else flat bordered dense class="text-left">
        <thead class="bg-primary text-white">
          <tr>
            <th>NIS</th>
            <th>Nama Siswa</th>
            <th>Progres</th>
            <th>Pre-Test</th>
            <th>Post-Test</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="s in students" :key="s.id">
            <td>{{ s.nis }}</td>
            <td class="text-weight-bold">{{ s.nama }}</td>
            <td>
              <div class="row items-center no-wrap">
                <q-linear-progress :value="s.progress / 100" color="primary" size="6px" class="q-mr-sm"
                  style="width: 60px" />
                <span class="text-caption">{{ s.progress }}%</span>
              </div>
            </td>
            <td>{{ s.preTest }}</td>
            <td>
              <q-badge :color="s.postTest >= 75 ? 'green' : (s.postTest > 0 ? 'orange' : 'grey')">
                {{ s.postTest || '-' }}
              </q-badge>
            </td>
          </tr>
        </tbody>
      </q-markup-table>
    </q-card-section>
  </q-card>
</template>

<script setup>
import { watch } from 'vue'
import { useTeacherProgress } from '../../composables/useTeacherProgress'

// Terima data dari guru-dashboard.vue
const props = defineProps({
  className: { type: String, required: true },
  subjectName: { type: String, required: true }
})

const { students, loadStudents, loading } = useTeacherProgress()

// Muat data setiap kali kelas atau mapel berubah
watch(
  () => [props.className, props.subjectName],
  ([newClass, newSubject]) => {
    if (newClass && newSubject) {
      loadStudents(newSubject, newClass)
    }
  },
  { immediate: true }
)
</script>
