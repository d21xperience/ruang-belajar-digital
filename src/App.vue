<!-- src/App.vue -->
<template>
  <!-- Layout Utama Global -->
  <q-layout view="lHh Lpr lFf">
    <!-- Header / Navbar Atas -->
    <q-header elevated class="app-header">
      <q-toolbar :dense="$q.screen.lt.sm" class="app-toolbar">
        <q-avatar square size="32px" class="q-mr-sm">
          <img src="@/assets/quasar-logo-vertical.svg" alt="Logo E-Modul" />
        </q-avatar>

        <q-toolbar-title class="app-title" shrink>
          {{ judulHeader }}
        </q-toolbar-title>

        <q-space />

        <!-- ═══════════════════════════════════════════════════════
       NAV BUTTONS — Disembunyikan di halaman materi
       ═══════════════════════════════════════════════════════ -->
        <template v-if="!isMateriPage">
          <q-btn flat dense no-caps icon="home" class="nav-btn gt-lg" :class="{ 'nav-btn--active': route.path === '/' }"
            @click="router.push('/')">
            <span class="nav-label q-ml-xs">Beranda</span>
          </q-btn>
          <q-btn flat dense no-caps icon="info" class="nav-btn"
            :class="{ 'nav-btn--active': route.path === '/tentang' }" @click="router.push('/tentang')">
            <span class="nav-label gt-xs q-ml-xs">Tentang</span>
          </q-btn>

          <q-btn flat dense no-caps icon="insights" data-tour="nav-analitik" class="nav-btn"
            :class="{ 'nav-btn--active': route.path == '/analitik' }" @click="router.push('/analitik')">
            <span class="nav-label gt-xs q-ml-xs">Analitik</span>
          </q-btn>

          <q-btn v-if="showTourButton" flat dense no-caps :icon="tourButtonIcon" class="nav-btn"
            :class="{ 'nav-btn--active': isTourActive }" @click="handleTourClick">
            <span class="nav-label gt-xs q-ml-xs">{{ tourButtonLabel }}</span>
          </q-btn>

          <q-btn flat dense no-caps icon="help_outline" data-tour="nav-faq" class="nav-btn"
            :class="{ 'nav-btn--active': route.path == '/faq' }" @click="router.push('/faq')">
            <span class="nav-label gt-xs q-ml-xs">FAQ</span>
          </q-btn>

          <!-- ═══════════════════════════════════════════════════════
               DYNAMIC AUTHENTICATION MENU
               ═══════════════════════════════════════════════════════ -->
          <q-btn-dropdown v-if="isAuthenticated" flat dense no-caps class="nav-btn text-white">
            <template #label>
              <div class="row items-center no-wrap">
                <q-icon name="account_circle" size="sm" />
                <span class="nav-label gt-xs q-ml-xs">
                  {{ currentUser?.nama?.split(',')[0] }}
                </span>
              </div>
            </template>

            <q-list padding style="min-width: 220px">
              <q-item>
                <q-item-section>
                  <q-item-label class="text-weight-bold">
                    {{ currentUser?.nama }}
                  </q-item-label>
                  <q-item-label caption>
                    @{{ currentUser?.username }} • {{ roleLabel }}
                  </q-item-label>
                </q-item-section>
              </q-item>

              <q-separator class="q-my-sm" />

              <q-item clickable v-close-popup :to="homeRoute">
                <q-item-section avatar>
                  <q-icon name="dashboard" color="primary" />
                </q-item-section>
                <q-item-section>Ke Dasbor {{ roleLabel }}</q-item-section>
              </q-item>

              <q-item clickable v-close-popup @click="handleLogout">
                <q-item-section avatar>
                  <q-icon name="logout" color="negative" />
                </q-item-section>
                <q-item-section class="text-negative text-weight-bold">
                  Keluar (Logout)
                </q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>

          <!-- Tombol Login jika belum masuk -->
          <q-btn v-else flat dense no-caps icon="login" class="nav-btn" @click="router.push('/login')">
            <span class="nav-label gt-xs q-ml-xs">Login</span>
          </q-btn>
        </template>
      </q-toolbar>
    </q-header>

    <!-- Halaman dari src/pages dirender di sini -->
    <q-page-container>
      <router-view v-slot="{ Component, route: r }">
        <component :is="Component" v-bind="r.params" />
      </router-view>
    </q-page-container>

    <!-- Footer -->
    <q-footer class="app-footer">
      <div class="footer-inner">
        <div class="footer-copyright">
          RBD &copy; 2026 &middot; Made with <span class="text-red-14">❤</span> by Deden Moh.J.
        </div>
        <div class="footer-datetime">
          <q-icon name="calendar_today" size="xs" class="q-mr-xs" />
          {{ currentDate }}, {{ currentTime }}
        </div>
      </div>
    </q-footer>

    <TourOverlay />
  </q-layout>
</template>

<script setup>
import { computed, onMounted, nextTick, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useCurrentDateTime } from '@/composables/ui/useCurrentDateTime'
import { useAuth } from './composables/useAuth'
import { useOnboarding } from './composables/useOnboarding'
import TourOverlay from './components/onboarding/TourOverlay.vue'
import { getRoleLabel, getRoleHomeRoute } from './domain/auth'

const { start: startTourById, isActive: isTourActive, maybeAutoStart } = useOnboarding()

// Ekstrak state dan fungsi autentikasi
const { isAuthenticated, currentUser, role, logout } = useAuth()
const roleLabel = computed(() => getRoleLabel(role.value))
const homeRoute = computed(() => getRoleHomeRoute(role.value))

const router = useRouter()
const route = useRoute()
const $q = useQuasar()
const isMateriPage = computed(() => route.path.startsWith('/materi/'))

// Update PAGE_TITLES untuk 3 role
const PAGE_TITLES = {
  '/': 'Ruang Belajar Digital',
  '/tentang': 'Tentang — Ruang Belajar Digital',
  '/faq': 'FAQ — Ruang Belajar Digital',
  '/analitik': 'Analitik — Ruang Belajar Digital',
  '/login': 'Login — Ruang Belajar Digital',
  '/guru-dashboard': 'Dashboard Guru — Ruang Belajar Digital',
  '/admin-dashboard': 'Dashboard Admin — Ruang Belajar Digital',
  '/siswa-dashboard': 'Dashboard Siswa — Ruang Belajar Digital',
  '/content-builder': 'Content Builder — Ruang Belajar Digital',
}

watch(
  () => route.path,
  (path) => {
    let title = PAGE_TITLES[path]

    // Dynamic routes
    if (!title && path.startsWith('/subject/')) {
      title = 'Mata Pelajaran — Ruang Belajar Digital'
    } else if (!title && path.startsWith('/materi/')) {
      title = 'Materi — Ruang Belajar Digital'
    } else if (!title && path.startsWith('/artikel/')) {
      title = 'Artikel — Ruang Belajar Digital'
    }

    document.title = title || 'Ruang Belajar Digital'
  },
  { immediate: true },
)

const { currentDate, currentTime } = useCurrentDateTime()

const judulHeader = computed(() => {
  if ($q.screen.lt.sm) return 'Ruang Belajar'
  return 'Ruang Belajar Digital'
})

onMounted(() => {
  // Trigger tour untuk first-time users
  maybeAutoStart('main', 1200)
})

// ═══════════════════════════════════════════════════════════
// Handler Logout
// ═══════════════════════════════════════════════════════════
function handleLogout() {
  $q.dialog({
    title: 'Konfirmasi',
    message: 'Apakah Anda yakin ingin keluar dari aplikasi?',
    cancel: true,
    persistent: true,
    ok: {
      label: 'Keluar',
      color: 'negative',
      unelevated: true
    }
  }).onOk(() => {
    logout()
    $q.notify({
      type: 'info',
      message: 'Anda telah berhasil keluar.',
      position: 'top'
    })
    router.push('/login')
  })
}

// ═══════════════════════════════════════════════════════════
// Smart tour launcher — redirect ke beranda kalau perlu
// ═══════════════════════════════════════════════════════════
async function handleTourClick() {
  if (isTourActive.value) return

  if (route.path.startsWith('/materi/')) {
    startTourById('materi', 0)
    return
  }

  if (route.path.startsWith('/subject/')) {
    startTourById('subject', 0)
    return
  }

  if (route.path === '/') {
    startTourById('main', 0)
    return
  }

  $q.notify({
    type: 'info',
    message: 'Membuka beranda untuk memulai tur…',
    icon: 'tour',
    position: 'top',
    timeout: 1200,
  })

  await router.push('/')
  window.scrollTo({ top: 0, behavior: 'instant' })
  await nextTick()
  setTimeout(() => {
    startTourById('main', 0)
  }, 400)
}

// ═══ Label tombol dinamis ═══
const tourButtonLabel = computed(() => {
  if (route.path.startsWith('/materi/')) return 'Tour Materi'
  if (route.path.startsWith('/subject/')) return 'Tour Subject'
  return 'Tour'
})

const tourButtonIcon = computed(() => {
  if (route.path.startsWith('/materi/')) return 'menu_book'
  if (route.path.startsWith('/subject/')) return 'library_books'
  return 'tour'
})

// ═══ Kapan tombol tampil ═══
const showTourButton = computed(() => {
  const excluded = ['/login', '/guru-dashboard', '/admin-dashboard', '/siswa-dashboard', '/content-builder']
  return !excluded.some((p) => route.path.startsWith(p))
})
</script>

<!--
  Style GLOBAL (tidak scoped)
-->
<style>
:root {
  --navy-900: #0b1f33;
  --navy-700: #16324f;
  --gold-500: #c9a227;
  --gold-100: #f3e7c4;
  --red-500: #a6403f;
  --red-100: #f1dcdb;
  --paper: #f4f6f8;
  --ink-900: #1b2733;
  --ink-500: #5b6b7c;
  --border: #d8dee5;
}

body {
  font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
  color: var(--ink-900);
}
</style>

<!-- Style khusus App.vue (header & footer) -->
<style scoped>
.app-header {
  background: linear-gradient(135deg, var(--navy-900) 0%, var(--navy-700) 100%);
}

.app-toolbar {
  padding-left: 12px;
  padding-right: 12px;
}

.app-title {
  font-weight: 700;
  font-size: 1.05rem;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nav-btn {
  color: #c7d2dc;
  min-width: 40px;
}

.nav-btn--active {
  color: var(--gold-500);
  font-weight: 600;
}

.nav-label {
  font-size: 0.85rem;
}

.app-footer {
  background: #ffffff;
  color: var(--ink-500);
  border-top: 1px solid var(--border);
}

.footer-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 16px;
  text-align: center;
  font-size: 0.8rem;
}

.footer-copyright {
  font-weight: 600;
  color: var(--ink-900);
}

.footer-datetime {
  display: flex;
  align-items: center;
}

/* Di layar lebih besar, sejajarkan kiri-kanan */
@media (min-width: 600px) {
  .footer-inner {
    flex-direction: row;
    justify-content: space-between;
    text-align: left;
  }
}
</style>
