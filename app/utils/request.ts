import type { $Fetch, FetchError, FetchOptions, FetchResponse } from 'ofetch'
import { useRuntimeConfig } from '#imports'
import { handleResponseError, injectRequestHeaders, USE_TOKEN_HEADER } from '~/middleware/api'

/** 附加在 ofetch options 上的内部字段，用于记录请求开始时间。 */
interface RequestMeta {
  startedAt?: number
  /** 为 true 时才附加 Authorization。鉴权接口不要开。 */
  useToken?: boolean
}

/** 对外暴露的请求参数类型（保留 ofetch 全部能力）。 */
export type RequestOptions = FetchOptions & RequestMeta

let httpClient: $Fetch | null = null

/**
 * 创建 $fetch 实例：
 * - baseURL 从 runtimeConfig.public.apiBase 读取（默认 /myapi）；
 * - 超时 60s；
 * - 请求/响应分别注入 header 与统一错误处理。
 * 返回值是 HTTP body 原样，鉴权接口不要在这里剥 { status, data }。
 */
function createClient(): $Fetch {
  return $fetch.create({
    baseURL: String(useRuntimeConfig().public.apiBase || '/myapi'),
    timeout: 60000,

    onRequest({ request, options }) {
      injectRequestHeaders(options as FetchOptions)
      ;(options as RequestOptions).startedAt = Date.now()

      const method = (options.method || 'GET').toUpperCase()
      console.debug(`[api] -> ${method} ${String(request)}`)
    },

    onResponse({ request, options, response }) {
      const startedAt = (options as RequestOptions).startedAt
      const elapsed = typeof startedAt === 'number' ? Date.now() - startedAt : 0
      const method = (options.method || 'GET').toUpperCase()

      console.debug(
        `[api] <- ${response.status} ${method} ${String(request)} (${elapsed}ms)`
      )
    },

    onResponseError({ request, options, response, error }) {
      const method = (options.method || 'GET').toUpperCase()
      console.warn(
        `[api] !! ${response?.status ?? 'NETWORK_ERROR'} ${method} ${String(request)}`
      )

      handleResponseError(error as FetchError)
    }
  })
}

/**
 * 懒加载单例：首次请求时才读取 runtimeConfig，避免模块顶层在 SSR 无 Nuxt 上下文时取值失败。
 */
function getClient(): $Fetch {
  if (!httpClient) {
    httpClient = createClient()
  }
  return httpClient
}

/**
 * 统一请求入口。
 *
 * @example
 * const health = await request<HealthResp>('/health', { method: 'GET' })
 * // 实际请求地址：<apiBase>/health，默认 /myapi/health
 */
export function request<T>(url: string, options: RequestOptions = {}): Promise<T> {
  const { useToken, ...rest } = options
  const headers = new Headers(rest.headers as HeadersInit | undefined)
  if (useToken) headers.set(USE_TOKEN_HEADER, '1')
  return getClient()<T>(url, { ...rest, headers })
}

/** 需要响应头的请求，例如周报 PDF。返回值带 headers 和原始 body。 */
export function requestRaw<T>(url: string, options: RequestOptions = {}): Promise<FetchResponse<T>> {
  const { useToken, ...rest } = options
  const headers = new Headers(rest.headers as HeadersInit | undefined)
  if (useToken) headers.set(USE_TOKEN_HEADER, '1')
  return getClient().raw<T>(url, { ...rest, headers })
}
