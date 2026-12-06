<template>
  <q-page class="faq-page">
    <div class="faq-wrap">
      <q-btn
        flat
        dense
        icon="arrow_back"
        label="Kembali ke Beranda"
        class="q-mb-md"
        @click="$router.push('/')"
      />

      <FaqSection />

      <div class="faq-meta">Terakhir diperbarui: {{ lastUpdated }}</div>
    </div>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import FaqSection from '../components/faq/FaqSection.vue'
import faqData from '../data/faq.json'

const lastUpdated = computed(() => {
  const iso = faqData.lastUpdated || ''
  if (!iso) return '—'
  const d = new Date(iso)
  const months = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ]
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`
})
</script>


<style scoped src="../css/pages/faq.scss"></style>
