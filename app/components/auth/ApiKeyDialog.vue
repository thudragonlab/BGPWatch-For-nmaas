<script setup lang="ts">
import AuthDialog from '~/components/auth/AuthDialog.vue'
import { addSource, delSource, getSourceIP } from '~/api/user'
import { errorText, message, messageBox } from '~/composables/useFeedback'
import { sessionState } from '~/composables/useSession'
import { normalizeUserInfo } from '~/utils/auth'
import { isIpAddress } from '~/utils/validate'

const open = defineModel<boolean>('open', { default: false })

const config = useRuntimeConfig()
const draft = ref('')
const sourceIps = ref<string[]>([])
const loading = ref(false)
const adding = ref(false)
const deleting = ref(false)
const armedIp = ref<string | null>(null)

const apiKey = computed(() => {
  const id = normalizeUserInfo(sessionState.value)?._id
  return typeof id === 'string' && id ? id : 'Empty'
})

const docHref = computed(() => {
  const base = String(config.public.apiBase || '/myapi').replace(/\/+$/, '')
  return `${base}/doc`
})

async function loadIps() {
  loading.value = true
  try {
    const result = await getSourceIP()
    sourceIps.value = result['source-ips']
  } catch (error) {
    sourceIps.value = []
    message(errorText(error))
  } finally {
    loading.value = false
  }
}

watch(open, (visible) => {
  armedIp.value = null
  if (visible) void loadIps()
})

async function addIp() {
  const ip = draft.value.trim()
  if (!isIpAddress(ip)) {
    await messageBox('IP invalid')
    return
  }
  adding.value = true
  try {
    const result = await addSource(ip)
    if (result.hasList) {
      sourceIps.value = result['source-ips']
      draft.value = ''
    }
  } catch (error) {
    message(errorText(error))
  } finally {
    adding.value = false
  }
}

async function removeIp(ip: string) {
  if (armedIp.value !== ip) {
    armedIp.value = ip
    return
  }
  if (deleting.value) return
  deleting.value = true
  try {
    const result = await delSource(ip)
    if (result.message) message(result.message)
    if (result.status) sourceIps.value = sourceIps.value.filter(item => item !== ip)
  } catch (error) {
    message(errorText(error))
  } finally {
    deleting.value = false
    armedIp.value = null
  }
}
</script>

<template>
  <AuthDialog :open="open" title="API KEY Setting" @close="open = false">
    <div class="auth-form">
      <p class="api-key-line">
        Your API KEY :
        <code>{{ apiKey }}</code>
      </p>
      <p class="api-doc">
        <a :href="docHref" target="_blank" rel="noopener noreferrer">myapi/doc</a>
      </p>
      <p v-if="loading" class="muted">Loading...</p>
      <p v-else-if="sourceIps.length === 0" class="muted">None</p>
      <ul v-else class="ip-list">
        <li v-for="ip in sourceIps" :key="ip" class="ip-chip">
          <span>{{ ip }}</span>
          <button
            type="button"
            class="ip-remove"
            :class="{ 'is-armed': armedIp === ip }"
            :aria-label="`Remove ${ip}`"
            @click="removeIp(ip)"
          >
            ×
          </button>
        </li>
      </ul>
      <form class="ip-add" novalidate @submit.prevent="addIp">
        <el-input v-model="draft" name="source" autocomplete="off" placeholder="Source IP" spellcheck="false" />
        <el-button class="auth-submit" native-type="submit" :loading="adding">
          add Source IP
        </el-button>
      </form>
    </div>
  </AuthDialog>
</template>
