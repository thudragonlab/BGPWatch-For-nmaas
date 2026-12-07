<script setup lang="ts">
import { openLoginDialog } from '~/composables/useLoginDialog'
import { refreshSession, sessionState } from '~/composables/useSession'

const ready = ref(false)

onMounted(() => {
  refreshSession()
  ready.value = true
})
</script>

<template>
  <button
    v-if="ready && !sessionState"
    type="button"
    class="retry-btn login-entry"
    @click="openLoginDialog()"
  >
    Login
  </button>
</template>
