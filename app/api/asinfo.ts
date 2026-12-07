import { request } from '~/utils/request'
import { unwrapService } from '~/api/subscribe'

/** 看板配置。未保存时后端可能给出空列表，页面再退回默认 4×4。 */
export function getDashboardConfig() {
  return request<unknown>('/get_dashboard_config', {
    method: 'POST',
    useToken: true
  }).then(body => unwrapService<unknown>(body))
}

export function getRouteHistoryStats(asn: string) {
  return request<unknown>(`/route_history_stats?asns=${encodeURIComponent(asn)}&qtype=g`, {
    method: 'GET'
  }).then(body => unwrapService<unknown>(body))
}

export function getPrefixList(asn: string) {
  return request<unknown>(`/prefix_list?asn=${encodeURIComponent(asn)}`, {
    method: 'GET'
  }).then(body => unwrapService<unknown>(body))
}

export function getDiffPrefixList(asn: string) {
  return request<unknown>(`/get_prefix_diff?asn=${encodeURIComponent(asn)}`, {
    method: 'GET'
  }).then(body => unwrapService<unknown>(body))
}

export function getBogonPrefixList(asn: string) {
  return request<unknown>(`/get_bogon_prefix_list?asn=${encodeURIComponent(asn)}`, {
    method: 'GET'
  }).then(body => unwrapService<unknown>(body))
}

export function getRouteBogonHistoryStats(asn: string) {
  return request<unknown>(`/route_bogon_history_stats?asns=${encodeURIComponent(asn)}`, {
    method: 'GET'
  }).then(body => unwrapService<unknown>(body))
}

export function getAddressDistribution(asn: string) {
  return request<unknown>(`/get_address_distribution?asn=${encodeURIComponent(asn)}`, {
    method: 'GET'
  }).then(body => unwrapService<unknown>(body))
}

export function getOsavByAsn(asn: string) {
  return request<unknown>(`/get_osav_by_asn?asn=${encodeURIComponent(asn)}`, {
    method: 'GET'
  }).then(body => unwrapService<unknown>(body))
}

export function getRoaValidate(asn: string, prefixList: string[]) {
  return request<unknown>(`/getRoaValidate?asn=${encodeURIComponent(asn)}`, {
    method: 'POST',
    body: { asn, prefix_list: prefixList }
  }).then(body => unwrapService<unknown>(body))
}

export function getWhoisValidate(asn: string, prefixList: string[]) {
  return request<unknown>(`/getWhoisValidate?asn=${encodeURIComponent(asn)}`, {
    method: 'POST',
    body: { asn, prefix_list: prefixList }
  }).then(body => unwrapService<unknown>(body))
}

export function getWhoisRouteState(asn: string, prefix: string) {
  const query = `asn=${encodeURIComponent(asn)}&prefix=${encodeURIComponent(prefix)}`
  return request<unknown>(`/get_whois_route_state?${query}`, {
    method: 'GET'
  }).then(body => unwrapService<unknown>(body))
}

/** ROA 校验走 /roa，不经过 /myapi。 */
export function getRoaValidity(asn: string, prefix: string) {
  return $fetch<unknown>(`/roa/api/v1/validity/${asn}/${prefix}`)
}

export function getPeerStats(asn: string) {
  return request<unknown>(`/get_peer_trace_by_asn?asn=${encodeURIComponent(asn)}`, {
    method: 'GET'
  }).then(body => unwrapService<unknown>(body))
}

export function getPeerTypeDistribute(asn: string) {
  return request<unknown>(`/getPeerTypeDistribute?asn=${encodeURIComponent(asn)}`, {
    method: 'GET'
  }).then(body => unwrapService<unknown>(body))
}

export function getPeerList(asn: string, ipVersion: number) {
  return request<unknown>(`/peer_list?asn=${encodeURIComponent(asn)}&ipversion=${ipVersion}`, {
    method: 'GET'
  }).then(body => unwrapService<unknown>(body))
}

export function getPathLengthAvg(asn: string) {
  return request<unknown>(`/get_path_avg_length?asn=${encodeURIComponent(asn)}&dur=7`, {
    method: 'GET'
  }).then(body => unwrapService<unknown>(body))
}
