/**
 * 旧邮件链接是 /#/verifyAccount 和 /#/updatePassword。
 * 当前应用用 history 路由，进来时改写成对应路径，查询参数原样保留。
 */
export default defineNuxtPlugin(async () => {
  const matched = window.location.hash.match(/^#\/(verifyAccount|updatePassword)\/?(\?[^#]*)?$/)
  const name = matched?.[1]
  if (name !== 'verifyAccount' && name !== 'updatePassword') return
  await navigateTo(`/${name}${matched?.[2] ?? ''}`, { replace: true })
})