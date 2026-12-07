/**
 * 前缀表上的单条 ROA 校验不走 /myapi。
 * 旧开发代理把 /roa 去掉后转到 RIPE RPKI Validator。
 */
export default defineEventHandler((event) => {
  const path = event.path.split('?')[0] || ''
  if (!path.startsWith('/roa/')) return
  return proxyRequest(event, `https://rpki-validator.ripe.net${path.slice('/roa'.length)}`)
})
