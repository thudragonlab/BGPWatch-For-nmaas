<script setup lang="ts">
import AuthField from '~/components/auth/AuthField.vue'
import { updatePwd } from '~/api/user'
import { errorText, message } from '~/composables/useFeedback'
import { decodeUserKey, firstQuery } from '~/utils/auth'
import { loadHelmJsVar } from '~/utils/helmConfig'
import { confirmPasswordError, emailError, resetPasswordError } from '~/utils/validate'

useHead({ title: 'Reset password · BGPWatch' })

const route = useRoute()
const router = useRouter()
const email = ref('')
const password = ref('')
const confirm = ref('')
const submitting = ref(false)
const configReady = ref(false)
const errors = reactive({
  email: '',
  password: '',
  confirm: ''
})

/** 等 Consul BGPWatch/pro/frontend/SALT 就绪后再解 query.user。 */
const userName = computed(() => {
  if (!configReady.value) return ''
  return decodeUserKey(firstQuery(route.query.user))
})

watch(email, () => {
  errors.email = ''
})
watch(password, () => {
  errors.password = ''
})
watch(confirm, () => {
  errors.confirm = ''
})

onMounted(async () => {
  await loadHelmJsVar()
  configReady.value = true
})

async function submit() {
  if (!userName.value || submitting.value) return
  errors.email = emailError(email.value)
  errors.password = resetPasswordError(password.value)
  errors.confirm = confirmPasswordError(password.value, confirm.value)
  if (errors.email || errors.password || errors.confirm) return

  submitting.value = true
  try {
    const result = await updatePwd(userName.value, password.value, email.value)
    window.alert(result.message ?? '')
    message('Please login again')
    await router.push('/')
  } catch (error) {
    message(errorText(error))
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <main class="page">
    <section class="auth-card">
      <p class="eyebrow">Account</p>
      <h1>Reset password</h1>
      <p v-if="!userName" class="auth-error">
        User information is missing, please re-enter this page
      </p>
      <form v-else class="auth-form is-wide" novalidate @submit.prevent="submit">
        <p class="muted">Username: {{ userName }}</p>
        <AuthField
          v-model="email"
          label="Email"
          type="email"
          name="email"
          autocomplete="email"
          :error="errors.email"
          wide
        />
        <AuthField
          v-model="password"
          label="New Password"
          type="password"
          name="new_password"
          autocomplete="new-password"
          :error="errors.password"
          wide
        />
        <AuthField
          v-model="confirm"
          label="Retype New Password"
          type="password"
          name="confirm"
          autocomplete="new-password"
          :error="errors.confirm"
          wide
        />
        <el-button class="auth-submit" native-type="submit" :loading="submitting">
          Update password
        </el-button>
      </form>
    </section>
  </main>
</template>
