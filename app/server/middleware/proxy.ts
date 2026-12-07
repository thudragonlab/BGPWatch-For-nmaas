/**
 * SSR 场景的可选反向代理中间件。
 *
 * 作用：当 runtimeConfig.public.apiBase 被覆盖为完整地址（以 http/https 开头）时，
 * 把发到本服务的 /myapi/** 请求代理到该地址，避免浏览器跨域，也方便服务端直接访问后端。
 *
 * 触发条件：
 * 1. apiBase 必须是绝对地址（http:// 或 https:// 开头）；
 * 2. 请求路径必须以 /myapi 开头。
 *
 * 当 apiBase 为默认的 '/myapi' 时直接跳过，避免请求被代理回自身形成自循环。
 */
export default defineEventHandler((event) => {
  const { public: { apiBase } } = useRuntimeConfig(event)

  if (typeof apiBase !== 'string' || !/^https?:\/\//i.test(apiBase)) {
    return
  }

  const path = event.path
  if (!path.startsWith('/myapi')) {
    return
  }

  // apiBase 已包含 /myapi，因此只拼接剩余路径，避免出现 /myapi/myapi/health。
  const target =
    apiBase.replace(/\/+$/, '') + path.slice('/myapi'.length)

  return proxyRequest(event, target)
})
