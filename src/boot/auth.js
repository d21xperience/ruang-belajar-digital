import { boot } from 'quasar/wrappers'
import { useAuthStore } from '../stores/useAuthStore'

export default boot(async () => {
  const store = useAuthStore()
  await store.restore()
})
