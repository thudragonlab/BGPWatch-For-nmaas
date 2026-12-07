import { request } from '~/utils/request'

/** 与旧 ConsulApi 对齐：Key + JSON 字符串化后的 data。 */
export interface ConsulKvRecord {
  Key: string
  data: string
}

interface GetValueBody {
  k?: string
  v?: unknown
}

/** 旧项目只在 NODE_ENV === 'pro' 时走 pro 前缀，其余一律 dev。 */
function frontendEnv() {
  return process.env.NODE_ENV === 'pro' ? 'pro' : 'dev'
}

function asRecord(body: unknown): GetValueBody {
  if (body && typeof body === 'object' && !Array.isArray(body)) {
    return body as GetValueBody
  }
  return {}
}

function toKvRecord(project: string, body: unknown, fallbackKey: string): ConsulKvRecord {
  const res = asRecord(body)
  const key = typeof res.k === 'string' && res.k ? res.k : fallbackKey
  return {
    Key: project === 'Global' ? `${project}/${key}` : key,
    data: JSON.stringify(res.v)
  }
}

/**
 * 读 BGPWatch 前端 Consul KV。
 * 实际路径：`{dev|pro}/frontend/{kv}`，project 固定 BGPWatch。
 * `env` 可强制指定；不传则沿用旧项目 NODE_ENV === 'pro' 规则。
 */
export async function getKV(kv: string, options?: { env?: 'dev' | 'pro' }) {
  const project = 'BGPWatch'
  const kvPath = `${options?.env ?? frontendEnv()}/frontend/${kv}`
  const body = await request<unknown>('/get_value', {
    method: 'GET',
    query: { kv: kvPath, project },
    timeout: 10000
  })
  return toKvRecord(project, body, kvPath)
}

/**
 * 读 Global 命名空间 KV。
 * 兼容旧路径写法：`/v1/kv/Global/Footer?dc=dc1` → kv=`Footer`。
 */
export async function getGlobalKV(kv: string) {
  const project = 'Global'
  const keyPath = kv.split(`${project}/`)[1]?.split('?')[0]
  if (!keyPath) {
    throw new Error(`无效的 KV 路径: ${kv}`)
  }
  const body = await request<unknown>('/get_value', {
    method: 'GET',
    query: { kv: keyPath, project },
    timeout: 10000
  })
  return toKvRecord(project, body, keyPath)
}

/** 把 ConsulApi 返回的 data 解回原值。 */
export function parseConsulData<T = unknown>(record: ConsulKvRecord): T {
  return JSON.parse(record.data) as T
}
