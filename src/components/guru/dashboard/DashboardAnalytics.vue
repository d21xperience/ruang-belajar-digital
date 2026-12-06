<template>
  <div>
    <q-card flat bordered class="analytics-card">
      <div class="card-head">
        <h2 class="card-title">Penyelesaian per Modul</h2>
      </div>
      <div class="module-bars">
        <div v-for="m in moduleCompletion" :key="m.moduleId" class="mb-row">
          <div class="mb-label">{{ m.label }}</div>
          <div class="mb-bar-wrap">
            <div class="mb-bar" :class="barClass(m.percent)" :style="{ width: m.percent + '%' }">
              <span v-if="m.percent >= 20" class="mb-percent">{{ m.percent }}%</span>
            </div>
          </div>
          <div class="mb-count">{{ m.passed }}/{{ m.total }}</div>
        </div>
      </div>
    </q-card>

    <q-card flat bordered class="analytics-card">
      <div class="card-head">
        <h2 class="card-title">Distribusi Skor Post Test</h2>
      </div>
      <div class="histogram">
        <div v-for="(b, i) in scoreHistogram" :key="i" class="hist-col">
          <div class="hist-bar-wrap">
            <div class="hist-bar" :style="{ height: b.percent + '%' }">
              <span v-if="b.count > 0" class="hist-count">{{ b.count }}</span>
            </div>
          </div>
          <div class="hist-label">{{ b.label }}</div>
        </div>
      </div>
    </q-card>
  </div>
</template>

<script setup>
defineProps({ moduleCompletion: Array, scoreHistogram: Array })
function barClass(percent) {
  if (percent >= 80) return 'mb-bar--high'
  if (percent >= 60) return 'mb-bar--mid'
  if (percent > 0) return 'mb-bar--low'
  return 'mb-bar--empty'
}
</script>

<style scoped>
.analytics-card {
  padding: 20px;
  margin-bottom: 16px;
  border-radius: 8px;
  background: #fff;
  border: 1px solid var(--border);
}

.card-title {
  font-size: 1.1rem;
  color: var(--navy-900);
  margin: 0 0 14px;
}

.module-bars {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mb-row {
  display: grid;
  grid-template-columns: 140px 1fr 60px;
  gap: 12px;
  align-items: center;
}

.mb-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--navy-900);
}

.mb-bar-wrap {
  height: 18px;
  background: #e0e6ec;
  border-radius: 3px;
  overflow: hidden;
}

.mb-bar {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 6px;
}

.mb-bar--high {
  background: #21ba45;
}

.mb-bar--mid {
  background: #c9a227;
}

.mb-bar--low {
  background: #f2c037;
}

.mb-count {
  font-family: monospace;
  font-size: 0.85rem;
  text-align: right;
}

.histogram {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
  align-items: end;
  height: 180px;
}

.hist-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
}

.hist-bar-wrap {
  flex: 1;
  width: 100%;
  display: flex;
  align-items: flex-end;
}

.hist-bar {
  width: 100%;
  background: #c9a227;
  border-radius: 3px 3px 0 0;
}
</style>
