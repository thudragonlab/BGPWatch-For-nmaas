<script setup lang="ts">
import { closeMessageBox, useFeedbackState } from '~/composables/useFeedback'
import { retainOverlayLock } from '~/composables/useOverlayLock'

const { toasts, messageBoxState } = useFeedbackState()
let releaseLock: (() => void) | null = null

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') closeMessageBox()
}

watch(messageBoxState, (box) => {
  releaseLock?.()
  releaseLock = null
  if (!import.meta.client) return
  if (!box) {
    window.removeEventListener('keydown', onKey)
    return
  }
  releaseLock = retainOverlayLock()
  window.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  releaseLock?.()
  if (import.meta.client) window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <Teleport to="body">
    <div class="toast-stack" aria-live="polite">
      <p v-for="item in toasts" :key="item.id" class="toast" role="status">{{ item.text }}</p>
    </div>
    <div
      v-if="messageBoxState"
      class="feedback-overlay"
      @mousedown.self="closeMessageBox"
    >
      <div class="feedback-box" role="alertdialog" aria-modal="true" :aria-label="messageBoxState.text">
        <p>{{ messageBoxState.text }}</p>
        <div class="feedback-actions">
          <button type="button" class="auth-submit" autofocus @click="closeMessageBox">
            OK
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
