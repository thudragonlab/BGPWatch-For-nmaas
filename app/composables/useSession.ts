import { ref } from 'vue'
import {
  bindSessionPublisher,
  getUserInfo,
  USER_INFO_KEY,
  type UserInfo
} from '~/utils/auth'

/** 界面读取的会话。源数据仍是 localStorage，这里只负责让侧栏立刻刷新。 */
export const sessionState = ref<UserInfo | null>(null)

bindSessionPublisher((user) => {
  sessionState.value = user
})

/**
 * 保持首屏为未登录，避免和服务端导航不一致。
 * 账号区在 mounted 之后再 refreshSession()。
 */

export function refreshSession() {
  sessionState.value = getUserInfo()
}

let syncInstalled = false

/** 其它标签页改了 userInfo 时，把当前页的会话对齐过去。 */
export function installSessionSync() {
  if (!import.meta.client || syncInstalled) return
  syncInstalled = true
  refreshSession()
  window.addEventListener('storage', (event) => {
    if (event.key === USER_INFO_KEY || event.key === null) refreshSession()
  })
}
