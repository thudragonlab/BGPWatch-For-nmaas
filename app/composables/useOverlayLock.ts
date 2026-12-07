let locks = 0

/** 多个弹层叠加时，最后一个关掉才恢复页面滚动。 */
export function retainOverlayLock() {
  if (!import.meta.client) return () => {}
  locks += 1
  document.body.classList.add('auth-lock')
  let released = false
  return () => {
    if (released) return
    released = true
    locks = Math.max(0, locks - 1)
    if (locks === 0) document.body.classList.remove('auth-lock')
  }
}
