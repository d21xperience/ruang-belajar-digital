<template>
  <Teleport to="body">
    <div v-if="exporting" ref="pdfRef" class="guru-pdf-target">
      <h1>Laporan Kelas {{ activeClass?.nama }}</h1>
      <p>Total Siswa: {{ stats.total }}</p>
      <table class="pdf-table">
        <thead>
          <tr>
            <th>Nama</th>
            <th>Modul Lulus</th>
            <th>Rata-rata</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="s in sortedStudents" :key="s.key">
            <td>{{ s.name }}</td>
            <td>{{ s.passed }} / {{ s.totalModules }}</td>
            <td>{{ s.avgPostScore }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </Teleport>
</template>
<script setup>
import { ref } from 'vue'
defineProps({ exporting: Boolean, activeClass: Object, stats: Object, sortedStudents: Array })
const pdfRef = ref(null)
defineExpose({ pdfRef }) // <-- PENTING: Ekspos ref agar bisa diakses parent
</script>
<style scoped>
.guru-pdf-target {
  position: fixed;
  top: 0;
  left: 0;
  width: 794px;
  background: #fff;
  padding: 40px;
  z-index: 999998;
}

.pdf-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
}

.pdf-table th,
.pdf-table td {
  border: 1px solid #ccc;
  padding: 8px;
}
</style>
