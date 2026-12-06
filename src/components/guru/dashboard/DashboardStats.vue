<template>
  <div class="stats-grid">
    <div class="stat-card">
      <div class="stat-label">TOTAL SISWA</div>
      <div class="stat-value">{{ stats.total }}</div>
      <div class="stat-caption">{{ stats.started }} sudah mulai</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">RATA-RATA POST TEST</div>
      <div class="stat-value">{{ stats.avg }}</div>
      <div class="stat-caption">{{ activeSubject?.judul || 'subject' }}</div>
    </div>
    <div class="stat-card stat-card--highlight">
      <div class="stat-label">TUNTAS SEMUA MODUL</div>
      <div class="stat-value">{{ stats.passedAll }}<span class="stat-unit">/{{ stats.total }}</span></div>
      <div class="stat-caption">dari {{ modules.length }} modul</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">FINAL TEST SELESAI</div>
      <div class="stat-value">{{ stats.finalDone }}<span class="stat-unit">/{{ stats.total }}</span></div>
      <div class="stat-caption">{{ stats.avgFinal > 0 ? `Rata-rata ${stats.avgFinal}` : '—' }}</div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  stats: Object, activeSubject: Object, modules: Array
})
</script>

<style scoped>
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.stat-card {
  padding: 16px;
  background: #fff;
  border: 1px solid var(--border, #d8dee5);
  border-radius: 6px;
}

.stat-card--highlight {
  background: linear-gradient(135deg, #fff9e6, #ffffff);
  border-color: var(--gold-500, #c9a227);
}

.stat-label {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.68rem;
  letter-spacing: 0.05em;
  color: var(--ink-500, #5b6b7c);
  margin-bottom: 4px;
}

.stat-value {
  font-size: 1.7rem;
  font-weight: 700;
  font-family: 'IBM Plex Mono', monospace;
  color: var(--navy-900, #0b1f33);
}

.stat-unit {
  font-size: 0.9rem;
  color: var(--ink-500, #5b6b7c);
  font-weight: 400;
}

.stat-caption {
  font-size: 0.72rem;
  color: var(--ink-500, #5b6b7c);
  margin-top: 4px;
}
</style>
