import { request } from '~/utils/request'

/**
 * 鉴权接口返回完整 JSON body，不剥 { status, data }。
 * 登录、注册、忘记密码、改密、邮箱确认都不带 Authorization。
 */
export interface AuthBody {
  status?: boolean | string | number | null
  statusCode?: string
  data?: unknown
  message?: string
}

export interface SourceIpResult {
  status: unknown
  message: string
  hasList: boolean
  'source-ips': string[]
}

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return {}
}

function stringList(value: unknown) {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string')
}

/**
 * get/add 需要能直接读到 source-ips。
 * 后端若套了 { status, data }，这里剥到带 source-ips 的那一层。
 * del 需要同一层上同时有 message 和 status。
 */
function normalizeSourceIp(body: unknown): SourceIpResult {
  const outer = asRecord(body)
  const inner = asRecord(outer.data)
  const outerList = outer['source-ips']
  const innerList = inner['source-ips']
  const useInner = !Array.isArray(outerList) && Array.isArray(innerList)
  const source = useInner ? { ...outer, ...inner } : outer
  const list = source['source-ips']

  return {
    status: source.status,
    message: typeof source.message === 'string' ? source.message : '',
    hasList: Array.isArray(list),
    'source-ips': stringList(list)
  }
}

export function Login(userName: string, password: string) {
  const body = new FormData()
  body.append('user_name', userName)
  body.append('password', password)
  return request<AuthBody>('/login', { method: 'POST', body })
}

export function VerifyMail(userName: string, password: string, email: string) {
  const body = new FormData()
  body.append('user_name', userName)
  body.append('password', password)
  body.append('email', email)
  return request<AuthBody>('/verifyEmail', { method: 'POST', body })
}

export function Register(token: string) {
  return request<AuthBody>(`/register?token=${encodeURIComponent(token)}`, {
    method: 'GET'
  })
}

export function forgetPwd(userName: string) {
  return request<AuthBody>(`/forget?userName=${encodeURIComponent(userName)}`, {
    method: 'GET'
  })
}

/**
 * 旧请求层在 status 为真时把响应剥成 data，页面再读 data.message。
 * 后端装饰器把同一句文案抄到 statusCode，message 本身不在最外层。
 */
export function forgetMessage(body: AuthBody) {
  const data = body.data
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const message = (data as { message?: unknown }).message
    if (typeof message === 'string' && message) return message
  }
  if (typeof body.statusCode === 'string' && body.statusCode) return body.statusCode
  if (typeof body.message === 'string' && body.message) return body.message
  return 'Error'
}

export function updatePwd(userName: string, pwd: string, email: string) {
  return request<AuthBody>('/updatePwd', {
    method: 'POST',
    body: { user: userName, pwd, email }
  })
}

export function getSourceIP() {
  return request<unknown>('/getSourceIP', { method: 'GET', useToken: true }).then(normalizeSourceIp)
}

export function addSource(ip: string) {
  return request<unknown>(`/addSourceIp?source=${encodeURIComponent(ip)}`, {
    method: 'GET',
    useToken: true
  }).then(normalizeSourceIp)
}

export function delSource(ip: string) {
  return request<unknown>(`/delSourceIp?source=${encodeURIComponent(ip)}`, {
    method: 'GET',
    useToken: true
  }).then(normalizeSourceIp)
}

export function getSubscribedByToken() {
  return request<unknown>('/get_subscribed_by_token', {
    method: 'GET',
    useToken: true
  })
}
