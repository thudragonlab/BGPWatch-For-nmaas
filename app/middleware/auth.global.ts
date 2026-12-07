/**
 * 全局路由中间件示例：仅打印路由变化，不做任何拦截。
 * 真正的 API 请求中间件位于 app/middleware/api.ts（被 utils/request.ts 调用）。
 */
export default defineNuxtRouteMiddleware((to, from) => {
  console.debug(`[auth] route ${from.fullPath} -> ${to.fullPath}`)
})
