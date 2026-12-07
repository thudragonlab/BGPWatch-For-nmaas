import { request } from '~/utils/request'

/** GET /myapi/health 的响应结构。 */
export interface HealthResp {
  /** 服务状态，常见取值为 ok / healthy / degraded。 */
  status: string
  /** 服务版本号（可选）。 */
  version?: string
  /** 运行时长（秒，可选）。 */
  uptime?: number
  /** 服务端时间戳（可选，ISO 字符串）。 */
  timestamp?: string
  /** 允许后端返回额外字段。 */
  [key: string]: unknown
}

/**
 * 健康检查。
 * request 的 baseURL 已经是 /myapi（或完整地址），因此这里只写 /health，
 * 最终请求地址为 /myapi/health。
 */
export function fetchHealth(): Promise<HealthResp> {
  return request<HealthResp>('/health', { method: 'GET' })
}
