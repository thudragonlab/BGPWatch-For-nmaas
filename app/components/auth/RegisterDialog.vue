<script setup lang="ts">
import AuthDialog from '~/components/auth/AuthDialog.vue'
import AuthField from '~/components/auth/AuthField.vue'
import { VerifyMail } from '~/api/user'
import { useReload } from '~/composables/useReload'
import { errorText, message, messageBox } from '~/composables/useFeedback'
import {
  confirmPasswordError,
  emailError,
  requiredPasswordError,
  userNameError
} from '~/utils/validate'

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  contained?: boolean
  /** 外层已经有对话框时，只渲染表单。 */
  embedded?: boolean
}>()

const emit = defineEmits<{
  'update:submitting': [value: boolean]
}>()

const userName = ref('')
const password = ref('')
const confirmPassword = ref('')
const email = ref('')
const submitting = ref(false)
const errors = reactive({
  userName: '',
  password: '',
  confirm: '',
  email: ''
})

const { reload } = useReload()

const shellBind = computed(() => {
  if (props.embedded) return {}
  return {
    open: open.value,
    title: 'Personal Information',
    busy: submitting.value,
    contained: props.contained,
    closable: props.contained,
    wide: props.contained,
    onClose: () => {
      open.value = false
    }
  }
})

watch(submitting, (value) => {
  emit('update:submitting', value)
})

watch(userName, () => {
  errors.userName = ''
})
watch(password, () => {
  errors.password = ''
})
watch(confirmPassword, () => {
  errors.confirm = ''
})
watch(email, () => {
  errors.email = ''
})

function valid() {
  errors.userName = userNameError(userName.value)
  errors.password = requiredPasswordError(password.value)
  errors.confirm = confirmPasswordError(password.value, confirmPassword.value)
  errors.email = emailError(email.value)
  return !errors.userName && !errors.password && !errors.confirm && !errors.email
}

async function submit() {
  if (submitting.value || !valid()) return
  submitting.value = true
  try {
    const body = await VerifyMail(userName.value, password.value, email.value)
    if (body.status !== 'failure') {
      open.value = false
      await messageBox('Please check your Email')
      reload()
      return
    }
    if (typeof body.data === 'string') message(body.data, 5000)
  } catch (error) {
    message(errorText(error), 5000)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <component :is="embedded ? 'div' : AuthDialog" :class="{ 'auth-embedded': embedded }" v-bind="shellBind">
    <form class="auth-form is-register" novalidate @submit.prevent="submit">
      <AuthField
        v-model="userName"
        label="UserName"
        name="username"
        autocomplete="username"
        placeholder="Please input username"
        :error="errors.userName"
        wide
      />
      <AuthField
        v-model="password"
        label="Password"
        type="password"
        name="password"
        autocomplete="new-password"
        placeholder="Please input password"
        :error="errors.password"
        wide
      />
      <AuthField
        v-model="confirmPassword"
        label="New password"
        type="password"
        name="new_password"
        autocomplete="new-password"
        placeholder="Please input password again"
        :error="errors.confirm"
        wide
      />
      <AuthField
        v-model="email"
        label="Email"
        type="email"
        name="email"
        autocomplete="email"
        placeholder="Please input email"
        :error="errors.email"
        wide
      />
      <el-button class="auth-submit" native-type="submit" :loading="submitting">
        Register
      </el-button>
    </form>
  </component>
</template>
