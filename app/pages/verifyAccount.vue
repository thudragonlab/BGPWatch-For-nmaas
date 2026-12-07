<script setup lang="ts">
import { Register as confirmRegister } from '~/api/user'
import { message } from '~/composables/useFeedback'
import { firstQuery, isUserRecord, setUserInfo } from '~/utils/auth'

useHead({ title: 'Verify account · BGPWatch' })

const route = useRoute()
const router = useRouter()
const started = ref(false)

onMounted(async () => {
  if (started.value) return
  started.value = true
  const token = firstQuery(route.query.token)
  if (!token) return
  try {
    const body = await confirmRegister(token)
    if (body.status === 'success' && isUserRecord(body.data)) {
      message('Register Success', 1000)
      setUserInfo(body.data)
      await router.replace('/')
      return
    }
    message('Register Failed')
  } catch {
    message('Register Failed')
  }
})
</script>

<template>
  <main class="page">
    <section class="auth-card">
      <p class="eyebrow">Account</p>
      <h1>Registering Please wait a moment...</h1>
    </section>
  </main>
</template>
