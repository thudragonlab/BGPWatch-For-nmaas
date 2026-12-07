import { onScopeDispose, ref, watchEffect } from 'vue'

type LoginOpener = (open: boolean) => void

export type AuthView = 'login' | 'register'

type GateHost = {
  active: () => boolean
  current: () => AuthView | null
  show: (view: AuthView) => void
}

let opener: LoginOpener | null = null
let pendingOpen = false
let gate: GateHost | null = null

/** 订阅页门禁是否正在显示。侧栏按钮这时只切换它，不再另开一个框。 */
export const authGateActive = ref(false)

/** 侧栏挂载登录框后注册。首页按钮不直接拿组件 ref。 */
export function bindLoginDialog(fn: LoginOpener) {
  opener = fn
  if (pendingOpen) {
    pendingOpen = false
    fn(true)
  }
  onScopeDispose(() => {
    if (opener === fn) opener = null
  })
}

/** 订阅页未登录时的登录/注册卡片。 */
export function bindAuthGate(host: GateHost) {
  gate = host
  const stop = watchEffect(() => {
    authGateActive.value = host.active()
  })
  onScopeDispose(() => {
    stop()
    if (gate === host) gate = null
    authGateActive.value = false
  })
}

/** 门禁已经打开时只切换内容。返回 true 表示不用再弹出侧栏对话框。 */
export function openAuthGate(view: AuthView) {
  if (!gate?.active()) return false
  if (gate.current() !== view) gate.show(view)
  return true
}

export function openLoginDialog() {
  if (openAuthGate('login')) return
  if (opener) opener(true)
  else pendingOpen = true
}
