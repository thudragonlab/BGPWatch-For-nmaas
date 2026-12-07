import { ref } from 'vue'
import { ApiError } from '~/middleware/api'

export interface ToastItem {
  id: number
  text: string
}

interface MessageBoxState {
  text: string
  resolve: () => void
}

const toasts = ref<ToastItem[]>([])
const messageBoxState = ref<MessageBoxState | null>(null)
let toastSeq = 0

export function useFeedbackState() {
  return { toasts, messageBoxState }
}

/** 短提示。注册失败展示 5 秒，邮箱确认成功约 1 秒。 */
export function message(text: string, duration = 3000) {
  if (!text) return
  const id = ++toastSeq
  toasts.value = [...toasts.value, { id, text }]
  setTimeout(() => {
    toasts.value = toasts.value.filter(item => item.id !== id)
  }, duration)
}

/** 需要用户点确定才继续的提示。 */
export function messageBox(text: string) {
  return new Promise<void>((resolve) => {
    const current = messageBoxState.value
    messageBoxState.value = { text, resolve }
    current?.resolve()
  })
}

export function closeMessageBox() {
  const current = messageBoxState.value
  messageBoxState.value = null
  current?.resolve()
}

export function errorText(error: unknown) {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error && error.message) return error.message
  return 'Request failed'
}
