<template>
  <q-card flat bordered>
    <q-card-section class="row items-center justify-between bg-primary text-white">
      <div class="text-h6">
        Daftar Kelas
        <span class="text-caption text-blue-2 q-ml-sm">(T.A {{ activeYear }} - {{ activeSemester }})</span>
      </div>
      <q-btn unelevated color="amber" text-color="dark" icon="add" label="Buat Kelas" @click="openCreateDialog" />
    </q-card-section>
    <q-card-section>
      <div v-if="filteredClasses.length === 0" class="text-center text-grey-6 q-pa-lg">
        Belum ada kelas untuk periode ini.
      </div>
      <q-list v-else separator>
        <q-item v-for="c in filteredClasses" :key="c.id">
          <q-item-section avatar>
            <q-avatar color="blue-1" text-color="primary" icon="school" />
          </q-item-section>
          <q-item-section>
            <q-item-label class="text-weight-bold text-subtitle1">{{ c.nama }}</q-item-label>
          </q-item-section>
          <q-item-section side>
            <div class="row q-gutter-xs">
              <q-btn flat round color="primary" icon="group" @click="openManageStudents(c)">
                <q-tooltip>Kelola Anggota Kelas</q-tooltip>
              </q-btn>
              <q-btn flat round color="orange" icon="edit" @click="openEditDialog(c)">
                <q-tooltip>Edit Kelas</q-tooltip>
              </q-btn>
              <q-btn flat round color="negative" icon="delete" @click="confirmDelete(c)">
                <q-tooltip>Hapus Kelas</q-tooltip>
              </q-btn>
            </div>
          </q-item-section>
        </q-item>
      </q-list>
    </q-card-section>

    <ClassManagerDialog v-model="classDialogOpen" :is-edit="isEditMode" :initial-data="selectedClass"
      :context-year="activeYear" :context-semester="activeSemester" @submit="handleSubmit" />

    <StudentManagerDialog v-model="studentDialogOpen" :class-id="selectedClassId" :class-name="selectedClassName"
      @added="handleStudentAdded" />
  </q-card>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useQuasar } from 'quasar'
import repo from '../../../repositories/guruStateRepository'
import ClassManagerDialog from '../../guru/ClassManagerDialog.vue'
import StudentManagerDialog from '../../guru/StudentManagerDialog.vue'

const props = defineProps({
  activeYear: String,
  activeSemester: String
})

const $q = useQuasar()
const state = reactive(repo.loadState())

const filteredClasses = computed(() => {
  return state.classes.filter(c => {
    if (!c.semester) return c.tahunAjaran === props.activeYear
    return c.tahunAjaran === props.activeYear && c.semester === props.activeSemester
  })
})

const classDialogOpen = ref(false)
const isEditMode = ref(false)
const selectedClass = ref({ nama: '' })
const editingClassId = ref(null)

function openCreateDialog() {
  isEditMode.value = false
  selectedClass.value = { nama: '' }
  editingClassId.value = null
  classDialogOpen.value = true
}

function openEditDialog(cls) {
  isEditMode.value = true
  selectedClass.value = { nama: cls.nama }
  editingClassId.value = cls.id
  classDialogOpen.value = true
}

function handleSubmit(formData) {
  if (isEditMode.value) {
    repo.updateClass(state, editingClassId.value, formData)
    $q.notify({ type: 'positive', message: 'Kelas diperbarui.', position: 'top' })
  } else {
    repo.createClass(state, formData.nama, props.activeYear, props.activeSemester)
    $q.notify({ type: 'positive', message: `Kelas "${formData.nama}" dibuat.`, position: 'top' })
  }
}

function confirmDelete(cls) {
  $q.dialog({
    title: 'Hapus Kelas',
    message: `Yakin menghapus kelas "${cls.nama}"?`,
    cancel: { label: 'Batal', flat: true },
    ok: { label: 'Hapus', color: 'negative', unelevated: true },
  }).onOk(() => {
    repo.deleteClass(state, cls.id)
    $q.notify({ type: 'info', message: 'Kelas dihapus.', position: 'top' })
  })
}

// Logika Siswa
const studentDialogOpen = ref(false)
const selectedClassId = ref(null)
const selectedClassName = ref('')

function openManageStudents(cls) {
  selectedClassId.value = cls.id
  selectedClassName.value = cls.nama
  studentDialogOpen.value = true
}

function handleStudentAdded(payload) {
  if (payload.type === 'manual') {
    const res = repo.addStudentManual(state, payload.classId, payload.student)
    if (!res.success) $q.notify({ type: 'negative', message: res.error, position: 'top' })
    else $q.notify({ type: 'positive', message: 'Siswa berhasil ditambahkan.', position: 'top' })
  } else if (payload.type === 'csv') {
    const res = repo.addStudentsBulk(state, payload.classId, payload.students)
    $q.notify({ type: 'positive', message: `${res.successCount} siswa diimport.`, position: 'top' })
  }
}
</script>
