// src/router/index.js
import { defineRouter } from '#q-app'
import { routes, handleHotUpdate } from 'vue-router/auto-routes'
import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory,
} from 'vue-router'
import { useAuth } from '../composables/useAuth'
import { getRoleHomeRoute } from '../domain/auth'

export default defineRouter(() => {
  const createHistory = import.meta.env.QUASAR_SERVER
    ? createMemoryHistory
    : import.meta.env.QUASAR_VUE_ROUTER_MODE === 'history'
      ? createWebHistory
      : createWebHashHistory

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createHistory(import.meta.env.QUASAR_VUE_ROUTER_BASE),
  })

  Router.beforeEach((to) => {
    const { isAuthenticated, role, isAdmin } = useAuth()

    // 1. Route butuh login (definisikan via <route> block)
    if (to.meta?.requiresAuth && !isAuthenticated.value) {
      return {
        path: '/login',
        query: { redirect: to.fullPath },
      }
    }

    // 2. Guard generik berbasis role
    if (to.meta?.requiredRole && role.value !== to.meta.requiredRole) {
      return { path: getRoleHomeRoute(role.value) }
    }

    // 3. Kompatibilitas lama: meta.requiresAdmin
    if (to.meta?.requiresAdmin && !isAdmin.value) {
      return { path: getRoleHomeRoute(role.value) }
    }

    return true
  })

  Router.onError((error, to) => {
    console.error('[Router Error]', {
      message: error?.message,
      to: to?.fullPath,
      stack: error?.stack,
    })
  })

  if (import.meta.hot) {
    handleHotUpdate(Router)
  }

  return Router
})
