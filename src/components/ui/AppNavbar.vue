<!-- src/components/AppNavbar.vue -->
<template>
  <!-- HEADER & TOOLBAR -->
  <q-header elevated class="app-header">
    <q-toolbar :dense="$q.screen.lt.sm" class="app-toolbar">
      <!-- SLOT 1: LOGO (Bisa diganti jika aplikasi/halaman lain butuh logo berbeda) -->
      <slot name="logo">
        <q-avatar square size="32px" class="q-mr-sm">
          <img src="@/assets/quasar-logo-vertical.svg" alt="Logo" />
        </q-avatar>
      </slot>

      <q-toolbar-title class="app-title" shrink>
        {{ judulHeader }}
      </q-toolbar-title>

      <q-space />

      <!-- NAVBAR UTAMA (LAYAR BESAR) -->
      <div class="gt-xs row no-wrap q-gutter-x-sm">
        <q-btn
          v-for="menu in menuItems"
          :key="menu.path"
          flat
          dense
          no-caps
          :icon="menu.icon"
          class="nav-btn"
          :class="{ 'nav-btn--active': route.path === menu.path, ...menu.class }"
          v-bind="menu.attrs"
          @click="navigateTo(menu.path)"
        >
          <span class="nav-label q-ml-xs">{{ menu.label }}</span>
        </q-btn>

        <!-- SLOT 2: TOMBOL KUSTOM TAMBAHAN (Misal: Tombol Tour/Login yang punya logika rumit) -->
        <slot name="action-buttons"></slot>
      </div>

      <!-- ICON BURGER (LAYAR KECIL) -->
      <q-btn
        v-if="menuItems.length > 0"
        flat
        dense
        round
        icon="menu"
        aria-label="Menu"
        class="lt-sm q-ml-sm"
        @click="toggleDrawer"
      />
    </q-toolbar>
  </q-header>

  <!-- SIDEBAR / DRAWER MOBILE -->
  <q-drawer v-model="drawerOpen" side="right" overlay bordered behavior="mobile" class="bg-grey-1">
    <q-scroll-area class="fit">
      <div class="q-pa-md flex flex-column">
        <div class="text-h6 q-mb-md border-bottom">{{ drawerTitle }}</div>

        <q-list padding class="menu-list text-primary">
          <!-- Merender menu secara dinamis dari props -->
          <q-item
            v-for="menu in menuItems"
            :key="menu.path"
            clickable
            v-ripple
            :active="route.path === menu.path"
            @click="navigateTo(menu.path)"
          >
            <q-item-section avatar>
              <q-icon :name="menu.icon" />
            </q-item-section>
            <q-item-section>{{ menu.label }}</q-item-section>
          </q-item>

          <!-- SLOT 3: Tempat merender konten kustom di mobile drawer -->
          <slot name="drawer-actions" :close-drawer="toggleDrawer"></slot>
        </q-list>
      </div>
    </q-scroll-area>
  </q-drawer>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

// PROPS YANG MEMBUAT KOMPONEN INI REUSABLE
defineProps({
  judulHeader: { type: String, default: 'My App' },
  drawerTitle: { type: String, default: 'Navigasi Menu' },
  // Data menu dikirim dalam bentuk Array Objek
  menuItems: {
    type: Array,
    default: () => [], // Contoh struktur: [{ label: 'Home', path: '/', icon: 'home' }]
  },
})

const route = useRoute()
const router = useRouter()
const drawerOpen = ref(false)

function toggleDrawer() {
  drawerOpen.value = !drawerOpen.value
}

function navigateTo(path) {
  router.push(path)
  drawerOpen.value = false
}
</script>
