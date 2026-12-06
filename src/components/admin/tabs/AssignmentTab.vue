<template>
  <q-card flat bordered>
    <q-card-section class="bg-primary text-white">
      <div class="text-h6">Tetapkan Guru ke Mata Pelajaran & Kelas</div>
      <div class="text-caption text-blue-1">T.A {{ activeYear }} - Semester {{ activeSemester }}</div>
    </q-card-section>

    <q-card-section class="row q-col-gutter-md items-end bg-grey-2">
      <!-- Pilih Guru -->
      <div class="col-12 col-md-3">
        <q-select
          v-model="newAssign.teacherId"
          :options="teacherOptions"
          label="Pilih Guru"
          outlined
          dense
          bg-color="white"
          emit-value
          map-options
        />
      </div>

      <!-- Pilih Mapel -->
      <div class="col-12 col-md-3">
        <q-select
          v-model="newAssign.subjectId"
          :options="subjectOptions"
          label="Pilih Mapel"
          outlined
          dense
          bg-color="white"
          emit-value
          map-options
        />
      </div>

      <!-- Pilih Kelas (MULTIPLE) -->
      <div class="col-12 col-md-4">
        <q-select
          v-model="newAssign.classIds"
          :options="classOptions"
          label="Pilih Kelas (Bisa lebih dari satu)"
          outlined
          dense
          bg-color="white"
          emit-value
          map-options
          multiple
          use-chips
        />
      </div>

      <!-- Tombol Tambah -->
      <div class="col-12 col-md-2">
        <q-btn
          color="primary"
          unelevated
          label="Tambahkan"
          class="full-width"
          @click="addAssignment"
          :disable="!newAssign.teacherId || newAssign.classIds.length === 0 || !newAssign.subjectId"
        />
      </div>
    </q-card-section>

    <q-separator />

    <!-- List Penugasan -->
    <q-card-section>
      <q-list separator>
        <q-item v-for="a in assignments" :key="a.id">
          <q-item-section avatar>
            <q-avatar color="primary" text-color="white" icon="assignment_ind" />
          </q-item-section>
          <q-item-section>
            <q-item-label class="text-weight-bold">{{ getTeacherName(a.teacherId) }}</q-item-label>
            <q-item-label caption>
              Mengajar Mapel: <b class="text-primary">{{ getSubjectName(a.subjectId) }}</b> <br />
              Di Kelas: <b>{{ getClassName(a.classId) }}</b> (T.A {{ a.tahunAjaran }} - {{ a.semester }})
            </q-item-label>
          </q-item-section>
          <q-item-section side>
            <q-btn flat round color="negative" icon="delete" @click="deleteAssignment(a.id)" />
          </q-item-section>
        </q-item>

        <q-item v-if="assignments.length === 0">
          <q-item-section class="text-center text-grey-6 q-py-md">Belum ada penugasan.</q-item-section>
        </q-item>
      </q-list>
    </q-card-section>
  </q-card>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import repo from '../../../repositories/guruStateRepository'
import contentRepo from '../../../repositories/contentRepository'
import { getAssignments, saveAssignment, removeAssignment } from '../../../repositories/assignmentRepository'
import { masterDataRepo } from '../../../repositories/masterDataRepository'

const props = defineProps({
  activeYear: String,
  activeSemester: String
})

const $q = useQuasar()
const state = reactive(repo.loadState())

const teachersList = computed(() => masterDataRepo.getTeachers())
const subjectsList = computed(() => contentRepo.getAllSubjects() || [])

const filteredClasses = computed(() => {
  return state.classes.filter(c => {
    if (!c.semester) return c.tahunAjaran === props.activeYear
    return c.tahunAjaran === props.activeYear && c.semester === props.activeSemester
  })
})

// Inisialisasi classIds sebagai array kosong
const newAssign = ref({ teacherId: null, classIds: [], subjectId: null })
const assignments = ref([])

const teacherOptions = computed(() => teachersList.value.map(t => ({ label: t.nama, value: t.id })))
const classOptions = computed(() => filteredClasses.value.map(c => ({ label: c.nama, value: c.id })))
const subjectOptions = computed(() => subjectsList.value.map(s => ({ label: s.judul, value: s.id })))

onMounted(() => {
  assignments.value = getAssignments()
})

function addAssignment() {
  const { teacherId, subjectId, classIds } = newAssign.value

  let successCount = 0
  let duplicateCount = 0

  // Looping untuk setiap kelas yang dipilih
  classIds.forEach(classId => {
    const payload = {
      teacherId,
      subjectId,
      classId,
      tahunAjaran: props.activeYear,
      semester: props.activeSemester
    }

    // Cek duplikat
    const exists = assignments.value.find(
      a => a.teacherId === payload.teacherId &&
           a.classId === payload.classId &&
           a.subjectId === payload.subjectId &&
           a.tahunAjaran === payload.tahunAjaran &&
           a.semester === payload.semester
    )

    if (exists) {
      duplicateCount++
    } else {
      const res = saveAssignment(payload)
      if (res) successCount++
    }
  })

  // Update UI
  assignments.value = getAssignments()

  // Notifikasi hasil
  if (successCount > 0 && duplicateCount === 0) {
    $q.notify({ type: 'positive', message: `${successCount} penugasan berhasil ditambahkan.`, position: 'top' })
  } else if (successCount > 0 && duplicateCount > 0) {
    $q.notify({ type: 'warning', message: `${successCount} ditambahkan, ${duplicateCount} dilewati (sudah ada).`, position: 'top' })
  } else if (successCount === 0 && duplicateCount > 0) {
    $q.notify({ type: 'negative', message: `Semua penugasan yang dipilih sudah ada.`, position: 'top' })
  }

  // Reset form (classIds kembali menjadi array kosong)
  newAssign.value = { teacherId: null, classIds: [], subjectId: null }
}

function deleteAssignment(id) {
  removeAssignment(id)
  assignments.value = getAssignments()
  $q.notify({ type: 'info', message: 'Penugasan dihapus.', position: 'top' })
}

// Helpers
function getTeacherName(id) { return teachersList.value.find(t => t.id === id)?.nama || id }
function getClassName(id) { return state.classes.find(c => c.id === id)?.nama || id }
function getSubjectName(id) { return subjectsList.value.find(s => s.id === id)?.judul || id }
</script>
