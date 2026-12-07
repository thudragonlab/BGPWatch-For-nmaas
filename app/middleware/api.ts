import type { FetchError, FetchOptions } from 'ofetch'
import { getToken } from '~/utils/auth'

/**
 * 内部标记：调用方传 useToken 时由 request() 写上，发出前删掉。
 * 不能用自定义 ofetch 字段，避免被当成查询参数或原样带到后端。
 */
export const USE_TOKEN_HEADER = 'x-bgpwatch-use-token'

/** 公共请求头：标识请求来源，便于后端做审计 / 灰度。 */
export const REQUEST_SOURCE_HEADER = 'X-Request-Source'
export const REQUEST_SOURCE = 'bgpwatch-helm'

/** 后端统一错误体结构（字段均为可选，兼容不同后端实现）。 */
export interface ApiErrorPayload {
  code?: string | number
  message?: string
  detail?: unknown
}

/**
 * 统一的 API 错误类型：把 HTTP 状态码、后端业务码与错误详情收敛到一个对象，
 * 页面层可以直接读取 code / message / detail 做展示或埋点。
 */
export class ApiError extends Error {
  readonly code: string | number
  readonly detail?: unknown
  readonly status?: number

  constructor(
    code: string | number,
    message: string,
    options: { detail?: unknown, status?: number } = {}
  ) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.detail = options.detail
    this.status = options.status
    // 保证跨编译目标（ES5 降级）时 instanceof 仍然可靠。
    Object.setPrototypeOf(this, ApiError.prototype)
  }
}

/**
 * 请求中间件：始终写来源头；只有调用方显式要求时才带 Bearer。
 * 没有 token 也照常发请求，不在这里跳登录。
 * 由 utils/request.ts 在 $fetch.create 的 onRequest 中调用。
 */
export function injectRequestHeaders(options: FetchOptions): void {
  const headers =
    options.headers instanceof Headers
      ? options.headers
      : new Headers(options.headers as HeadersInit | undefined)

  const useToken = headers.get(USE_TOKEN_HEADER) === '1'
  headers.delete(USE_TOKEN_HEADER)
  headers.set(REQUEST_SOURCE_HEADER, REQUEST_SOURCE)

  if (useToken) {
    const token = getToken()
    if (token) headers.set('Authorization', `Bearer ${token}`)
  }

  options.headers = headers
}

/** 把后端响应体解析成统一错误结构，非 JSON 响应时退化为文本消息。 */
function parseErrorPayload(error: FetchError): ApiErrorPayload {
  let raw = error.response?._data ?? error.data
  if (raw instanceof ArrayBuffer) raw = new TextDecoder().decode(raw)

  if (typeof raw === 'string' && raw.trim() && !raw.trim().startsWith('<')) {
    return { message: raw.slice(0, 200) }
  }

  if (raw && typeof raw === 'object') {
    return raw as ApiErrorPayload
  }

  return {}
}

/**
 * 响应错误中间件：统一解析后端错误码，抛出 ApiError。
 * 由 utils/request.ts 在 $fetch.create 的 onResponseError 中调用。
 */
export function handleResponseError(error: FetchError): never {
  const status = error.response?.status
  const payload = parseErrorPayload(error)

  const code = payload.code ?? status ?? 'NETWORK_ERROR'
  const message = payload.message ?? (error.message || '请求失败，请稍后重试')

  throw new ApiError(code, message, {
    detail: payload.detail,
    status
  })
}
