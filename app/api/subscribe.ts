import { request, requestRaw } from '~/utils/request'

/** 旧 axios 在 status 为真时返回 data。装饰器包了一层 { status, data }。 */
export function unwrapService<T>(body: unknown): T {
  if (body && typeof body === 'object' && 'status' in body && 'data' in body) {
    const record = body as { status: unknown, data: T }
    if (record.status) return record.data
  }
  return body as T
}

export interface SubscribedAs {
  _id: string | number
  [key: string]: unknown
}

export interface SubscribeResult {
  status?: string | boolean
  message?: string
  msg?: string
  as_list?: unknown[]
}

export function getSubscribedByToken() {
  return request<unknown>('/get_subscribed_by_token', {
    method: 'GET',
    useToken: true
  }).then(body => unwrapService<{ as_list?: SubscribedAs[] }>(body))
}

export function subscribeAsList(asList: number[]) {
  return request<unknown>('/add_as_with_list', {
    method: 'POST',
    body: { as_list: asList },
    useToken: true
  }).then(body => unwrapService<SubscribeResult>(body))
}

export function deleteAsList(asList: Array<string | number>) {
  return request<unknown>('/del_as_in_list', {
    method: 'PUT',
    body: { as_list: asList },
    useToken: true
  }).then(body => unwrapService<SubscribeResult>(body))
}

export function addPrefixSubscribe(prefix: string, asn: string) {
  return request<unknown>('/add_prefix_subscribe', {
    method: 'POST',
    body: { prefix, asn },
    useToken: true
  }).then(body => unwrapService<SubscribeResult>(body))
}

export function searchAs2PrefixPathInfo() {
  return request<unknown>('/search_as2prefix_path_info', {
    method: 'POST',
    useToken: true
  }).then(body => unwrapService<Record<string, Record<string, unknown[]>>>(body))
}

export function getAs2prefixPath(prefix: string, asn: string) {
  return request<unknown>('/get_as2prefix_path', {
    method: 'POST',
    body: { prefix, asn },
    useToken: true
  }).then(body => unwrapService<Record<string, PathInfo>>(body))
}

export function removeAs2prefixPath(prefix: string[], asn: string) {
  return request<unknown>('/remove_as2prefix_path', {
    method: 'POST',
    body: { prefix, asn },
    useToken: true
  }).then(body => unwrapService<SubscribeResult>(body))
}

export interface PathInfo {
  date?: string
  prefix?: string
  diff?: string[]
  status?: boolean | string
  msg?: string
  path?: Array<string | number>
  shift_as?: Array<string | number>
}

export function getAsInfoByList(asnList: number[]) {
  return request<unknown>('/getAsInfoByList', {
    method: 'POST',
    body: asnList,
    useToken: true
  }).then(body => unwrapService<unknown>(body))
}

export function updateEmailSetting(emailSetting: Record<string, boolean>) {
  return request<unknown>('/update_email_setting', {
    method: 'POST',
    body: emailSetting,
    useToken: true
  })
}

function pdfFileName(disposition: string | null) {
  const matched = /filename=([^;]+)/i.exec(disposition || '')
  const name = matched?.[1]?.trim().replace(/^"|"$/g, '')
  return name || 'week-report.pdf'
}

function bytesOf(data: unknown) {
  if (data instanceof ArrayBuffer) return data
  if (ArrayBuffer.isView(data)) {
    return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer
  }
  return null
}

function isPdf(data: ArrayBuffer) {
  return data.byteLength >= 4 && new TextDecoder().decode(data.slice(0, 4)) === '%PDF'
}

function reportError(data: unknown) {
  const bytes = bytesOf(data)
  const text = bytes ? new TextDecoder().decode(bytes) : typeof data === 'string' ? data : ''
  if (!text) return 'Export failed, please try again.'
  try {
    const body = JSON.parse(text) as { message?: string, statusCode?: string, data?: { data?: string } }
    return body.message || body.statusCode || body.data?.data || text.slice(0, 180)
  } catch {
    return text.slice(0, 180)
  }
}

function savePdf(data: ArrayBuffer, fileName: string) {
  const url = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * 旧 axios 拦截器对 URL 含 report 的请求用 arraybuffer。
 * content-type 为 application/pdf 时按 content-disposition 的文件名下载，弹窗只等结果。
 */
export async function exportWeekReport(start: number, end: number, asnList: string[]) {
  const query = asnList.map(asn => `asn=${encodeURIComponent(asn)}`).join('&')
  const response = await requestRaw<ArrayBuffer>(
    `/export_week_report?st=${start}&et=${end}&${query}`,
    { method: 'GET', useToken: true, responseType: 'arrayBuffer', timeout: 30 * 60 * 1000 }
  )
  const type = (response.headers.get('content-type') || '').split(';')[0]?.trim().toLowerCase()
  const bytes = bytesOf(response._data)
  if (bytes && (type === 'application/pdf' || isPdf(bytes))) {
    savePdf(bytes, pdfFileName(response.headers.get('content-disposition')))
    return
  }
  throw new Error(reportError(response._data))
}

export function getEvents(path: string, start: number, end: number, asns: Array<string | number>) {
  return request<unknown>(`${path}?st=${start}&et=${end}&event_type=ALL`, {
    method: 'POST',
    body: { asns },
    useToken: true,
    timeout: 3 * 60 * 1000
  }).then(body => unwrapService<unknown>(body))
}
