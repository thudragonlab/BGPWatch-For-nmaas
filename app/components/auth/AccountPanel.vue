<script setup lang="ts">
import LoginDialog from '~/components/auth/LoginDialog.vue'
import RegisterDialog from '~/components/auth/RegisterDialog.vue'
import ApiKeyDialog from '~/components/auth/ApiKeyDialog.vue'
import AuthDialog from '~/components/auth/AuthDialog.vue'
import { authGateActive, bindLoginDialog, openAuthGate } from '~/composables/useLoginDialog'
import { useAuthLogin } from '~/composables/useAuthLogin'
import { useReload } from '~/composables/useReload'
import { refreshSession, sessionState } from '~/composables/useSession'
import { clearUserInfo } from '~/utils/auth'

defineProps<{
  /** 桌面端收起为图标栏时，未登录不显示 Login / Register。 */
  iconOnly: boolean
}>()

const route = useRoute()
const router = useRouter()
const { reload } = useReload()

const root = ref<HTMLElement | null>(null)
const authMode = ref<'login' | 'register' | null>(null)
const registerOpen = ref(false)
const registerBusy = ref(false)
const apiVisible = ref(false)
const menuOpen = ref(false)
const {
  submitting: loginSubmitting,
  forgetSubmitting,
  error: loginError,
  login: onLogin,
  forget: onForget
} = useAuthLogin()

if (import.meta.client) refreshSession()

const profile = computed(() => normalizeUserInfo(sessionState.value))

const displayName = computed(() => {
  const user = profile.value
  if (!user) return ''
  return String(user.user_name || user.username || '')
})

const displayEmail = computed(() => {
  const email = profile.value?.email
  return typeof email === 'string' && email ? email : 'No email'
})

const dialogBusy = computed(() => authMode.value === 'register' ? registerBusy.value : loginSubmitting.value)

function openLogin() {
  if (sessionState.value) return
  if (openAuthGate('login')) {
    authMode.value = null
    return
  }
  if (authMode.value === 'login') return
  authMode.value = 'login'
}

function openRegister() {
  if (sessionState.value) return
  if (openAuthGate('register')) {
    authMode.value = null
    return
  }
  if (authMode.value === 'register') return
  authMode.value = 'register'
}

bindLoginDialog((open) => {
  if (!open) {
    authMode.value = null
    return
  }
  openLogin()
})

watch(authGateActive, (active) => {
  if (active) authMode.value = null
})

watch(authMode, (mode) => {
  if (mode === 'login') loginError.value = ''
  if (mode === 'register') registerOpen.value = true
})

watch(registerOpen, (open) => {
  if (!open && authMode.value === 'register') authMode.value = null
})

watch(sessionState, (user) => {
  menuOpen.value = false
  authMode.value = null
  if (!user) apiVisible.value = false
})

watch(() => route.fullPath, () => {
  menuOpen.value = false
})

function onDocumentPointer(event: Event) {
  if (!menuOpen.value) return
  const target = event.target
  if (!(target instanceof Node)) return
  if (root.value?.contains(target)) return
  menuOpen.value = false
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointer)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointer)
})

defineExpose({
  openLogin,
  get login() {
    return {
      get LoginVisible() {
        return authMode.value === 'login'
      },
      set LoginVisible(value: boolean) {
        if (value) openLogin()
        else if (authMode.value === 'login') authMode.value = null
      },
      open: openLogin
    }
  }
})

async function signOut() {
  menuOpen.value = false
  clearUserInfo()
  if (route.path !== '/') await router.replace('/')
  reload()
}

function openApiSetting() {
  menuOpen.value = false
  apiVisible.value = true
}
</script>

<template>
  <div ref="root" class="account" :class="{ 'is-collapsed': iconOnly, 'is-empty': iconOnly && !sessionState }">
    <template v-if="sessionState">
      <button
        type="button"
        :class="iconOnly ? 'collapsed-user-btn' : 'user-btn'"
        :aria-expanded="menuOpen"
        aria-haspopup="true"
        :title="displayName"
        @click="menuOpen = !menuOpen"
      >
        <svg v-if="iconOnly" class="user-glyph" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="8" r="3.2" />
          <path d="M5.2 19c1.2-3 3.5-4.4 6.8-4.4s5.6 1.4 6.8 4.4" />
        </svg>
        <span v-else class="user-btn-text">{{ displayName }}</span>
      </button>
      <div v-if="menuOpen" class="user-info-popup" role="menu">
        <div class="profile">
          <img src="/user-profile.svg" width="60" height="60" alt="">
        </div>
        <div class="user-row">
          <span class="label">Username:</span>
          <span class="value">{{ displayName || 'User' }}</span>
        </div>
        <div class="user-row">
          <span class="label">Email:</span>
          <span class="value">{{ displayEmail }}</span>
        </div>
        <div class="user-actions">
          <button type="button" class="logout-action" role="menuitem" @click="signOut">
            Sign out
          </button>
          <button type="button" class="api-action" role="menuitem" @click="openApiSetting">
            API-KEY Setting
          </button>
        </div>
      </div>
    </template>

    <template v-else-if="!iconOnly">
      <el-button class="login-btn" @click="openLogin">Login</el-button>
      <el-button class="register-btn" @click="openRegister">Register</el-button>
    </template>

    <AuthDialog
      v-if="!sessionState"
      :open="authMode !== null"
      :title="authMode === 'register' ? 'Personal Information' : 'Login'"
      :centered="authMode !== 'register'"
      :busy="dialogBusy"
      modal-class="auth-dialog-overlay"
      @close="authMode = null"
    >
      <LoginDialog
        v-if="authMode === 'login'"
        embedded
        :submitting="loginSubmitting"
        :forget-submitting="forgetSubmitting"
        :error="loginError"
        @login="onLogin"
        @forget="onForget"
      />
      <RegisterDialog
        v-else-if="authMode === 'register'"
        v-model:open="registerOpen"
        embedded
        @update:submitting="registerBusy = $event"
      />
    </AuthDialog>
    <ApiKeyDialog v-if="sessionState" v-model:open="apiVisible" />
  </div>
</template>
