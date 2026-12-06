<template>
  <q-page class="login-page">
    <div class="login-wrap">
      <q-card flat bordered class="login-card">
        <div class="login-head">
          <h1>Masuk</h1>
          <p>Ruang Belajar Digital</p>
        </div>

        <q-form @submit.prevent="doLogin">
          <q-input
            v-model="username"
            outlined
            dense
            label="Username"
            autocomplete="username"
            autofocus
            class="q-mb-md"
            :disable="loading"
          >
            <template #prepend><q-icon name="person" /></template>
          </q-input>

          <q-input
            v-model="password"
            outlined
            dense
            type="password"
            label="Password"
            autocomplete="current-password"
            class="q-mb-md"
            :disable="loading"
          >
            <template #prepend><q-icon name="lock" /></template>
          </q-input>

          <q-checkbox v-model="remember" dense label="Ingat saya 7 hari" class="q-mb-md" />

          <div v-if="error" class="login-error">
            <q-icon name="error" size="16px" />
            {{ error }}
          </div>

          <q-btn
            type="submit"
            class="btn-primary-tech full-width"
            unelevated
            :loading="loading"
            icon="login"
            label="Masuk"
          />
        </q-form>

        <div class="login-footer">
          <q-btn flat dense icon="arrow_back" label="Kembali ke Beranda" @click="goHome" />
        </div>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuth } from '../composables/useAuth'
import { getRoleHomeRoute, pickUserDisplayName } from '../domain/auth'

const route = useRoute()
const router = useRouter()
const $q = useQuasar()
const { login, isAuthenticated, role } = useAuth()

const username = ref('')
const password = ref('')
const remember = ref(false)
const loading = ref(false)
const error = ref('')

onMounted(() => {
  if (isAuthenticated.value) {
    redirectAfterLogin()
  }
})

function redirectAfterLogin() {
  const redirect = route.query.redirect

  if (redirect && typeof redirect === 'string') {
    router.replace(redirect)
    return
  }

  router.replace(getRoleHomeRoute(role.value))
}

async function doLogin() {
  error.value = ''
  loading.value = true

  try {
    const result = await login(username.value, password.value, remember.value)

    if (!result.ok) {
      error.value = result.error
      return
    }

    $q.notify({
      type: 'positive',
      message: `Selamat datang, ${pickUserDisplayName(result.user)}!`,
      position: 'top',
    })

    redirectAfterLogin()
  } catch (e) {
    error.value = `Terjadi kesalahan: ${e.message}`
  } finally {
    loading.value = false
  }
}

function goHome() {
  router.push('/')
}
</script>


<style scoped src="../css/pages/login.scss"></style>
