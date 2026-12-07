<script setup lang="ts">
import AuthDialog from '~/components/auth/AuthDialog.vue'
import AuthField from '~/components/auth/AuthField.vue'

export interface LoginForm {
  userName: string
  password: string
}

const visible = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  submitting?: boolean
  forgetSubmitting?: boolean
  error?: string
  /** 订阅页门禁比侧栏 Login 多出的说明。 */
  hint?: string
  contained?: boolean
  /** 外层已经有对话框时，只渲染表单。 */
  embedded?: boolean
}>()

const shellBind = computed(() => {
  if (props.embedded) return {}
  return {
    open: visible.value,
    title: 'Login',
    centered: true,
    busy: props.submitting,
    contained: props.contained,
    onClose: () => {
      visible.value = false
    }
  }
})

const emit = defineEmits<{
  login: [form: LoginForm]
  forget: [form: LoginForm]
  register: []
}>()

const userName = ref('')
const password = ref('')

function form(): LoginForm {
  return { userName: userName.value, password: password.value }
}

function show() {
  visible.value = true
}

defineExpose({
  get LoginVisible() {
    return visible.value
  },
  set LoginVisible(value: boolean) {
    visible.value = value
  },
  open: show
})
</script>

<template>
  <component :is="embedded ? 'div' : AuthDialog" :class="{ 'auth-embedded': embedded }" v-bind="shellBind">
    <p v-if="hint" class="auth-login-hint">{{ hint }}</p>
    <form class="auth-form" novalidate @submit.prevent="emit('login', form())">
      <AuthField
        v-model="userName"
        label="UserName:"
        name="username"
        autocomplete="username"
        placeholder="Please input username"
      />
      <AuthField
        v-model="password"
        label="Password:"
        type="password"
        name="password"
        autocomplete="current-password"
        placeholder="Please input password"
      />
      <p v-if="error" class="auth-error auth-error-line">{{ error }}</p>
      <el-button class="auth-submit" native-type="submit" :loading="submitting">
        Login
      </el-button>
      <div v-if="contained" class="auth-links">
        <button
          type="button"
          class="auth-link"
          :disabled="forgetSubmitting"
          @click="emit('forget', form())"
        >
          Forgot password
        </button>
        <span class="auth-link-split" aria-hidden="true" />
        <button type="button" class="auth-link" @click="emit('register')">
          Create account
        </button>
      </div>
      <div v-else class="auth-forget">
        <button
          type="button"
          class="auth-text-btn"
          :disabled="forgetSubmitting"
          @click="emit('forget', form())"
        >
          forget password
        </button>
      </div>
    </form>
  </component>
</template>
