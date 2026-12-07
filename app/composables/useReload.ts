/** 递增后重挂页面，让已经挂载的视图重新读取 localStorage。侧栏不在页面内，靠 sessionState 更新。 */
export function useReload() {
  const pageKey = useState('bgpwatch-page-key', () => 0)

  function reload() {
    pageKey.value += 1
  }

  return { pageKey, reload }
}
