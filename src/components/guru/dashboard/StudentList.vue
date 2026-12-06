<template>
  <q-card flat bordered class="analytics-card">
    <div class="card-head">
      <h2 class="card-title">Daftar Siswa</h2>
    </div>
    <q-list separator>
      <q-item v-for="s in sortedStudents" :key="s.key" clickable @click="openDetail(s)">
        <q-item-section avatar>
          <q-avatar color="primary" text-color="white">{{ s.name.substring(0, 2).toUpperCase() }}</q-avatar>
        </q-item-section>
        <q-item-section>
          <q-item-label class="text-weight-bold">{{ s.name }}</q-item-label>
          <q-item-label caption>
            Post: {{ s.finalScore > 0 ? s.finalScore : s.avgPostScore }} | Rank: {{ s.rank }}/{{ s.totalStudents }}
          </q-item-label>
        </q-item-section>
      </q-item>
    </q-list>

    <q-dialog v-model="detailOpen">
      <q-card v-if="selected" style="width: 400px; padding: 20px;">
        <h3>{{ selected.name }}</h3>
        <p>NIS: {{ selected.nis }} | Kelas: {{ selected.class }}</p>
        <q-btn label="Tutup" @click="detailOpen = false" />
      </q-card>
    </q-dialog>
  </q-card>
</template>

<script setup>
import { ref } from 'vue'
defineProps({ sortedStudents: Array })
const detailOpen = ref(false)
const selected = ref(null)
function openDetail(s) { selected.value = s; detailOpen.value = true }
</script>
<style scoped>
.analytics-card {
  padding: 20px;
  margin-bottom: 16px;
  background: #fff;
  border-radius: 8px;
  border: 1px solid var(--border);
}

.card-title {
  font-size: 1.1rem;
  margin: 0 0 14px;
}
</style>
