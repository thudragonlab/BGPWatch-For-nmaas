import type { EChartsOption } from 'echarts'
import countryNames from '~/utils/codeCountry.json'

export interface DashboardCell {
  comp_id: string
  comp_pos: number
  occupied: boolean
}

export interface BlockSpec {
  id: string
  title: string
  width: number
  height: number
}

export interface CountTrio {
  Match: number
  'No-Match': number
  'Not-Found': number
}

export interface PrefixOption {
  value: string
  label: string
  children?: PrefixOption[]
}

export interface PrefixBundle {
  ipv4: Record<string, string[]>
  ipv6: Record<string, string[]>
  suspIpv4: Record<string, string[]>
  suspIpv6: Record<string, string[]>
  suspPrefixSet: Set<string>
  prefixList: string[]
  options: PrefixOption[]
}

export interface DiffItem {
  changeType: string
  prefix: string
  prefixType: 'v4' | 'v6'
  networkBits: string
}

export interface DiffBundle {
  ipv4: Record<string, string[]>
  ipv6: Record<string, string[]>
  diff: { v4: string[], v6: string[] }
  prefixList: string[]
  options: PrefixOption[]
}

export interface PeerRow {
  asn: string
  PeerType: string
  export: number
  import: number
  change?: 'add' | 'remove'
}

export interface AsNameInfo {
  name?: string
  org?: string
  country?: string
  cone?: number
}

export interface TrendModel {
  points: Array<Record<string, unknown>>
  last: number
  empty: boolean
  color: string
}

const countries = countryNames as Record<string, string>

export const AS_INFO_BLOCKS: BlockSpec[] = [
  { id: 'asinfo', title: 'AS Info', width: 2, height: 1 },
  { id: 'asinfomini', title: 'AS Info', width: 1, height: 1 },
  { id: 'path-length-avg', title: 'AS Hops Avg', width: 1, height: 1 },
  { id: 'ipv4-prefix', title: 'IPv4 Prefix Length Distribution', width: 1, height: 1 },
  { id: 'ipv6-prefix', title: 'IPv6 Prefix Length Distribution', width: 1, height: 1 },
  { id: 'ip-prefix', title: 'Prefix Length Distribution (ALL)', width: 1, height: 1 },
  { id: 'ipv4-prefix-count', title: 'IPv4 Prefix Count Trend', width: 1, height: 1 },
  { id: 'ipv6-prefix-count', title: 'IPv6 Prefix Count Trend', width: 1, height: 1 },
  { id: 'ip-prefix-count', title: 'Prefix Count Trend (ALL)', width: 1, height: 1 },
  { id: 'ipv4-bogon-info', title: 'IPv4 Bogon Info Trend', width: 1, height: 1 },
  { id: 'ipv6-bogon-info', title: 'IPv6 Bogon Info Trend', width: 1, height: 1 },
  { id: 'ipv4-address-size', title: 'IPv4 Address Size Trend (/24)', width: 1, height: 1 },
  { id: 'ipv6-address-size', title: 'IPv6 Address Size Trend (/48)', width: 1, height: 1 },
  { id: 'ip-address-size', title: 'Address Size Trend (ALL)', width: 1, height: 1 },
  { id: 'ipv4-isav', title: 'IPv4 ISAV', width: 1, height: 1 },
  { id: 'ipv6-isav', title: 'IPv6 ISAV', width: 1, height: 1 },
  { id: 'ip-isav', title: 'IP ISAV (ALL)', width: 1, height: 1 },
  { id: 'ipv4-osav', title: 'IPv4 OSAV', width: 1, height: 1 },
  { id: 'ipv6-osav', title: 'IPv6 OSAV', width: 1, height: 1 },
  { id: 'ip-osav', title: 'IP OSAV (ALL)', width: 1, height: 1 },
  { id: 'ipv4-roa-whois', title: 'IPv4 ROA&Whois', width: 1, height: 1 },
  { id: 'ipv6-roa-whois', title: 'IPv6 ROA&Whois', width: 1, height: 1 },
  { id: 'ip-roa-whois', title: 'IP ROA&Whois (ALL)', width: 1, height: 1 },
  { id: 'prefix-anomaly', title: 'Prefix Anomaly Trend', width: 1, height: 1 },
  { id: 'ares-anomaly', title: 'Path Anomaly Trend', width: 1, height: 1 },
  { id: 'routeleak-anomaly', title: 'RouteLeak Anomaly Trend', width: 1, height: 1 },
  { id: 'anomaly-line', title: 'Anomaly Trend (ALL)', width: 1, height: 1 },
  { id: 'as-peer-change', title: 'Peer Count Trend', width: 1, height: 1 },
  { id: 'ip-peers', title: 'Peers Count (ALL)', width: 1, height: 1 }
]

export const DEFAULT_AS_INFO_LAYOUT: DashboardCell[] = [
  { comp_id: 'asinfomini', comp_pos: 0, occupied: false },
  { comp_id: 'prefix-anomaly', comp_pos: 1, occupied: false },
  { comp_id: 'ares-anomaly', comp_pos: 2, occupied: false },
  { comp_id: 'routeleak-anomaly', comp_pos: 3, occupied: false },
  { comp_id: 'ipv4-prefix-count', comp_pos: 4, occupied: false },
  { comp_id: 'ipv6-prefix-count', comp_pos: 5, occupied: false },
  { comp_id: 'ipv4-address-size', comp_pos: 6, occupied: false },
  { comp_id: 'ipv6-address-size', comp_pos: 7, occupied: false },
  { comp_id: 'as-peer-change', comp_pos: 8, occupied: false },
  { comp_id: 'ip-prefix', comp_pos: 9, occupied: false },
  { comp_id: 'ipv4-bogon-info', comp_pos: 10, occupied: false },
  { comp_id: 'ipv6-bogon-info', comp_pos: 11, occupied: false },
  { comp_id: 'ipv4-isav', comp_pos: 12, occupied: false },
  { comp_id: 'ipv6-isav', comp_pos: 13, occupied: false },
  { comp_id: 'ipv4-roa-whois', comp_pos: 14, occupied: false },
  { comp_id: 'ipv6-roa-whois', comp_pos: 15, occupied: false }
]

const BLOCK_BY_ID = Object.fromEntries(AS_INFO_BLOCKS.map(block => [block.id, block]))

export function blockSpec(id: string) {
  return BLOCK_BY_ID[id]
}

let rememberedLayout: DashboardCell[] | null = null

export function savedDashboardLayout() {
  return rememberedLayout
}

export function rememberDashboardLayout(layout: DashboardCell[] | null) {
  rememberedLayout = layout
}

export function dashboardCells(body: unknown): DashboardCell[] {
  const list = Array.isArray(body)
    ? body
    : recordOf(body).dashboard_config
  if (!Array.isArray(list) || !list.length) return []
  return list.flatMap((item) => {
    const record = recordOf(item)
    const id = String(record.comp_id ?? '')
    const pos = Number(record.comp_pos)
    if (!id || !Number.isInteger(pos)) return []
    return [{ comp_id: id, comp_pos: pos, occupied: Boolean(record.occupied) }]
  })
}

export function countryName(code: unknown) {
  const text = String(code ?? '')
  return countries[text] || text || 'Unknown'
}

export function addCommas(value: unknown) {
  return String(value ?? 0).replace(/(\d)(?=(?:\d{3})+$)/g, '$1,')
}

export function compactNumber(value: unknown) {
  const number = Number(value)
  if (!Number.isFinite(number) || number === 0) return '0'
  const abs = Math.abs(number)
  if (abs >= 1_000_000_000) return `${trimZero(number / 1_000_000_000)}B`
  if (abs >= 1_000_000) return `${trimZero(number / 1_000_000)}M`
  if (abs >= 1000) return `${trimZero(number / 1000)}K`
  return String(number)
}

export function lastDays() {
  const days: string[] = []
  for (let offset = 7; offset >= 0; offset -= 1) {
    const date = new Date()
    date.setDate(date.getDate() - offset)
    days.push(formatDay(date))
  }
  return days
}

export function formatDay(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}${month}${day}`
}

export function recentRange() {
  const end = new Date()
  const start = new Date()
  start.setDate(end.getDate() - 7)
  return [start.getTime(), end.getTime()] as const
}

export function asList(body: unknown) {
  if (Array.isArray(body)) return body.filter(isRecord)
  const record = recordOf(body)
  if (Array.isArray(record.data)) return record.data.filter(isRecord)
  if (Array.isArray(record.result)) return record.result.filter(isRecord)
  return []
}

export function groupByDay(rows: unknown[]) {
  const grouped: Record<string, unknown[]> = {}
  for (const day of lastDays()) grouped[day] = []
  for (const row of rows) {
    if (!isRecord(row) || row.start_time == null) continue
    const day = formatDay(new Date(row.start_time as string | number))
    if (grouped[day]) grouped[day].push(row)
  }
  return Object.entries(grouped).map(([day, items]) => `${day}|${items.length}`)
}

export function historySeries(value: unknown) {
  if (!Array.isArray(value) || !value.length) return lastDays().map(day => `${day}|0`)
  return value.map(item => String(item))
}

export function firstRecord(body: unknown) {
  if (Array.isArray(body)) return isRecord(body[0]) ? body[0] : {}
  return recordOf(body)
}

export function trendModel(rows: string[] | null | undefined, color: string, label: 'compact' | 'minmax' | 'none' = 'compact', paintEmpty = false): TrendModel {
  if (!rows?.length) return { points: [], last: 0, empty: true, color: paintEmpty ? '#52c41a' : color }
  const empty = rows.every(item => Number(item.split('|')[1]) === 0)
  const counts = rows.map(item => Number(item.split('|')[1]))
  const minValue = Math.min(...counts)
  const maxValue = Math.max(...counts)
  let last = 0
  const points = rows.map((item, index) => {
    const [day = '', count = '0'] = item.split('|')
    let axis = day
    if (index === 0) axis += '-s'
    if (index === rows.length - 1) {
      last = Number(count)
      axis += '-e'
    }
    return { value: [axis, count] } as Record<string, unknown>
  })
  if (!empty && points.length !== 1 && label !== 'none') {
    markExtreme(points, minValue, 'min', label)
    markExtreme(points, maxValue, 'max', label, minValue)
  }
  return { points, last, empty, color: empty && paintEmpty ? '#52c41a' : color }
}

export interface AnomalyLineSeries {
  name: string
  color: string
  points: Array<Record<string, unknown>>
}

export function anomalyLinePoints(rows: string[]) {
  return trendModel(rows, '#722ED1').points.map((point) => {
    const next = { ...point }
    delete next.itemStyle
    return next
  })
}

export function anomalyLineOption(series: AnomalyLineSeries[]): EChartsOption {
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'line' },
      confine: true,
      formatter(params: unknown) {
        const rows = (Array.isArray(params) ? params : [params]) as Array<{ marker?: string, seriesName?: string, data?: { value?: unknown[] } }>
        const day = String(rows[0]?.data?.value?.[0] ?? '').split('-')[0]
        const lines = rows.map(row => (
          `<div style="display:flex;justify-content:space-between"><div>${row.marker || ''}${row.seriesName || ''}</div><b style="margin-left:20px">${row.data?.value?.[1] ?? ''}</b></div>`
        )).join('')
        return `<div><div>${day}</div>${lines}</div>`
      }
    },
    legend: {
      type: 'scroll',
      orient: 'vertical',
      align: 'left',
      top: 0,
      left: 0,
      itemHeight: 10,
      itemWidth: 12,
      itemGap: 10,
      textStyle: { fontSize: 10 }
    },
    grid: {
      width: '55%',
      top: 20,
      bottom: 0,
      right: '2%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      axisLabel: {
        color: '#767676',
        fontSize: 9,
        fontWeight: 900,
        margin: 15,
        interval: (_index: number, value: string) => value.split('-').length > 1,
        formatter: (value: string) => `${value.substring(4, 6)}/${value.substring(6, 8)}`
      },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { show: false }
    },
    yAxis: {
      type: 'value',
      min: (value: { min: number }) => value.min,
      max: (value: { max: number }) => value.max,
      axisLabel: { show: false },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { show: false }
    },
    series: series.map(item => ({
      name: item.name,
      type: 'line' as const,
      smooth: true,
      symbolSize: 9,
      animation: false,
      data: item.points,
      lineStyle: { color: item.color },
      itemStyle: { color: item.color },
      label: { color: '#00000073', fontSize: 9, fontWeight: 400, lineHeight: 3 },
      areaStyle: {
        color: {
          type: 'linear' as const,
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: '#9254de40' },
            { offset: 0.05, color: '#9254de40' },
            { offset: 0.99, color: '#9254de03' },
            { offset: 1, color: '#9254de03' }
          ]
        }
      }
    }))
  }
}

export function lineOption(model: TrendModel, grid: Record<string, unknown>, bogon = false): EChartsOption {
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'line' },
      confine: true,
      formatter(params: unknown) {
        const row = (Array.isArray(params) ? params[0] : params) as { marker?: string, data?: { value?: unknown[] } }
        const value = row.data?.value || []
        const day = String(value[0] ?? '').split('-')[0]
        return `<div>${row.marker || ''}${day}<b style="margin-left:20px">${value[1] ?? ''}</b></div>`
      }
    },
    grid,
    xAxis: {
      type: 'category',
      axisLabel: {
        color: '#767676',
        fontSize: 9,
        fontWeight: 900,
        margin: 15,
        interval: (_index: number, value: string) => value.split('-').length > 1,
        formatter: (value: string) => `${value.substring(4, 6)}/${value.substring(6, 8)}`
      },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { show: false }
    },
    yAxis: {
      type: 'value',
      min: (value: { min: number }) => bogon ? value.min - 100 : value.min,
      max: (value: { max: number }) => value.max,
      axisLabel: { show: false },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { show: false }
    },
    series: [lineSeries(model)]
  }
}

export function prefixGroups(value: unknown) {
  const out: Record<string, string[]> = {}
  for (const [key, list] of Object.entries(recordOf(value))) {
    if (Array.isArray(list)) out[key] = list.map(String)
  }
  return out
}

export function prefixBundle(body: unknown): PrefixBundle {
  const record = recordOf(body)
  const ipv4 = prefixGroups(record.ipv4)
  const ipv6 = prefixGroups(record.ipv6)
  const suspIpv4 = prefixGroups(record.susp_ipv4)
  const suspIpv6 = prefixGroups(record.susp_ipv6)
  const flat = (groups: Record<string, string[]>) => Object.values(groups).flat()
  const susp = [...flat(suspIpv4), ...flat(suspIpv6)]
  return {
    ipv4,
    ipv6,
    suspIpv4,
    suspIpv6,
    suspPrefixSet: new Set(susp),
    prefixList: [...new Set([...flat(ipv4), ...flat(ipv6), ...susp])],
    options: [
      { value: 'v4', label: 'IPv4', children: lengthOptions(ipv4) },
      { value: 'v6', label: 'IPv6', children: lengthOptions(ipv6) },
      { value: 'susp_v4', label: 'Susp IPv4', children: lengthOptions(suspIpv4) },
      { value: 'susp_v6', label: 'Susp IPv6', children: lengthOptions(suspIpv6) }
    ]
  }
}

export function lengthOptions(groups: Record<string, string[]>): PrefixOption[] {
  return Object.keys(groups).map(prefix => ({
    label: Number.isNaN(Number(prefix)) ? 'Bogon' : `/${prefix}`,
    value: Number.isNaN(Number(prefix)) ? 'Bogon' : prefix
  }))
}

export function omitPrefixes(groups: Record<string, string[]>, remove: Set<string>) {
  const next: Record<string, string[]> = {}
  for (const [key, list] of Object.entries(groups)) {
    const kept = list.filter(item => !remove.has(item))
    if (kept.length) next[key] = kept
  }
  return next
}

export function diffItems(body: unknown): DiffItem[] {
  const row = firstRecord(body)
  const list = Array.isArray(row.to_origin) ? row.to_origin : []
  return list.map((item) => {
    const [changeType = '', prefix = ''] = String(item).split('|')
    return {
      changeType,
      prefix,
      prefixType: prefix.includes('.') ? 'v4' : 'v6',
      networkBits: prefix.split('/')[1] || ''
    }
  })
}

export interface ChartViewport {
  height: number
  width: number
}

const designViewport: ChartViewport = { height: 1080, width: 1920 }

function font1080(size: number, viewport: ChartViewport = designViewport) {
  return viewport.height / 1080 * size
}

function font1920(size: number, viewport: ChartViewport = designViewport) {
  return viewport.width / 1920 * size
}

export function prefixBarOption(groups: Record<string, string[]>, viewport: ChartViewport = designViewport): EChartsOption {
  const keys = Object.keys(groups)
  const lengths = keys.map(key => groups[key]?.length || 0)
  const max = Math.max(0, ...lengths)
  const min = lengths.length ? Math.min(...lengths) : 0
  const offset = max / 30
  const data = keys.map((key) => {
    const count = groups[key]?.length || 0
    const point: Record<string, unknown> = {
      value: count < offset ? offset : count,
      realValue: count
    }
    if (lengths.length && (count === max || count === min)) {
      point.label = { show: true, position: 'top', formatter: () => compactNumber(count) }
    }
    return point
  })
  return {
    tooltip: {
      trigger: 'axis',
      confine: true,
      formatter(params: unknown) {
        const row = (Array.isArray(params) ? params[0] : params) as { marker?: string, axisValueLabel?: string, data?: { realValue?: number } }
        return `<div>${row.marker || ''} /${row.axisValueLabel || ''}<b style="margin-left:20px">${row.data?.realValue ?? 0}</b></div>`
      }
    },
    grid: { width: '90%', top: 20, bottom: 0, left: '5%', right: '5%', containLabel: true },
    xAxis: {
      type: 'category',
      data: keys,
      axisLabel: {
        color: '#767676',
        fontSize: font1080(9, viewport),
        fontWeight: 900,
        margin: 1,
        interval: barInterval(keys.length)
      },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { show: false }
    },
    yAxis: {
      type: 'value',
      axisLabel: { show: false },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { show: false }
    },
    series: [{
      type: 'bar',
      data,
      barGap: 5,
      label: { color: '#00000073', fontSize: 9, fontWeight: 400, lineHeight: 3 },
      itemStyle: {
        borderRadius: 5,
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: '#722ed1' },
            { offset: 1, color: '#fff' }
          ]
        }
      }
    }]
  }
}

export interface PeerCountPoint {
  name: string
  value: number
}

export function peerBarOption(points: PeerCountPoint[], viewport: ChartViewport = designViewport): EChartsOption {
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'line' },
      confine: true,
      formatter(params: unknown) {
        const row = (Array.isArray(params) ? params[0] : params) as { marker?: string, axisValueLabel?: string, data?: { realValue?: number } }
        return `<div>${row.marker || ''}${row.axisValueLabel || ''}<b style="margin-left:20px">${row.data?.realValue ?? 0}</b></div>`
      }
    },
    grid: { width: '100%', top: '15%', bottom: 0, left: 0, containLabel: true },
    xAxis: {
      type: 'category',
      data: points.map(item => item.name),
      axisLabel: {
        show: true,
        color: '#767676',
        fontSize: font1080(9, viewport),
        fontWeight: 900,
        margin: 1,
        interval: 0
      },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { show: false }
    },
    yAxis: {
      type: 'value',
      axisLabel: { show: false },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { show: false }
    },
    series: [{
      type: 'bar',
      data: points.map(item => ({
        value: item.value,
        realValue: item.value,
        label: {
          show: true,
          position: 'top',
          formatter: () => compactNumber(item.value)
        }
      })),
      barGap: 5,
      label: { color: '#00000073', fontSize: 9, fontWeight: 400, lineHeight: 3 },
      itemStyle: {
        borderRadius: 5,
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: '#722ed1' },
            { offset: 1, color: '#fff' }
          ]
        }
      }
    }]
  }
}

export function namedValues(value: unknown) {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    const record = recordOf(item)
    const name = String(record.name ?? '')
    const amount = Number(record.value ?? 0)
    if (!name) return []
    return [{ name, value: amount }]
  })
}

export function mergeNamed(left: { name: string, value: number }[], right: { name: string, value: number }[]) {
  const map = new Map<string, number>()
  for (const item of [...left, ...right]) map.set(item.name, (map.get(item.name) || 0) + item.value)
  return [...map.entries()].map(([name, value]) => ({ name, value }))
}

export function isavPieOption(items: Array<{ name: string, value: number, itemStyle?: { color: string } }>, viewport: ChartViewport = designViewport, center = 'ISAV'): EChartsOption {
  const sum = items.reduce((total, item) => total + item.value, 0)
  return {
    title: {
      text: center,
      left: 'center',
      top: 'middle',
      textStyle: { color: '#000', fontSize: font1080(14, viewport), fontWeight: 900, height: font1080(16, viewport) }
    },
    tooltip: { trigger: 'item', confine: true },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['50%', '50%'],
      clockwise: false,
      padAngle: 2,
      minAngle: 5,
      label: {
        position: 'outer',
        alignTo: 'edge',
        margin: 2,
        fontSize: font1080(12, viewport),
        fontWeight: 900,
        overflow: 'none',
        formatter: (params: unknown) => {
          const row = params as { name?: string, value?: number }
          if (!sum) return row.name || ''
          return `${row.name || ''} ${(((row.value || 0) / sum) * 100).toFixed(1)}%`
        }
      },
      labelLine: { minTurnAngle: 50, maxSurfaceAngle: 10, length: font1920(5, viewport), length2: font1920(5, viewport) },
      itemStyle: { borderColor: '#fff', borderWidth: 1, borderRadius: 5 },
      emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } },
      data: items
    }]
  }
}

export function countTrio(value: unknown): CountTrio {
  const record = recordOf(value)
  return {
    Match: numberOf(record.Match ?? record.match),
    'No-Match': numberOf(record['No-Match'] ?? record.no_match),
    'Not-Found': numberOf(record['Not-Found'] ?? record.not_found)
  }
}

export function stringList(value: unknown) {
  return Array.isArray(value) ? value.map(String) : []
}

export function roaBarOption(roa: CountTrio, whois: CountTrio, viewport: ChartViewport = designViewport): EChartsOption {
  const roaSum = roa.Match + roa['No-Match'] + roa['Not-Found']
  const whoisSum = whois.Match + whois['No-Match'] + whois['Not-Found']
  const ratio = (count: number, sum: number) => sum ? count / sum : 0
  const series = [
    stack('Not Found', '#faad14', roa['Not-Found'], whois['Not-Found'], roaSum, whoisSum),
    stack('No Match', '#ff4d4f', roa['No-Match'], whois['No-Match'], roaSum, whoisSum),
    stack('Match', '#52c41a', roa.Match, whois.Match, roaSum, whoisSum)
  ]
  roundTop(series, 0)
  roundTop(series, 1)
  return {
    tooltip: {
      trigger: 'item',
      confine: true,
      formatter(params: unknown) {
        const row = params as { marker?: string, seriesName?: string, data?: { name?: number } }
        return `<div>${row.marker || ''} ${row.seriesName || ''}<b style="margin-left:20px">${row.data?.name ?? 0}</b></div>`
      }
    },
    grid: { left: 8, right: 8, top: 12, bottom: 8, containLabel: true },
    xAxis: {
      type: 'category',
      data: ['ROA', 'Whois'],
      axisLabel: { color: '#615e82', fontSize: font1080(9, viewport), margin: font1080(5, viewport), fontWeight: 400 },
      axisTick: { show: false },
      axisLine: { show: true, lineStyle: { color: '#e5e5ef', width: 1.5 } }
    },
    yAxis: {
      type: 'value',
      max: 1,
      axisLabel: {
        showMinLabel: true,
        showMaxLabel: false,
        fontSize: font1080(9, viewport),
        formatter: (value: number) => String(Math.ceil(value * roaSum))
      },
      splitLine: { show: false }
    },
    series: series.map(item => ({
      ...item,
      data: item.data.map(point => ({
      name: point.name,
      value: ratio(point.name, point.sum),
      itemStyle: point.itemStyle
    }))
    }))
  }
}

export function ipToBinary(ipAddress: string) {
  if (ipAddress.includes('.')) {
    return ipAddress.split('.').map(part => Number.parseInt(part, 10).toString(2).padStart(8, '0')).join('')
  }
  return expandIpv6(ipAddress).split(':').map(part => Number.parseInt(part || '0', 16).toString(2).padStart(16, '0')).join('')
}

export function prefixMatches(prefix: string, search: string) {
  if (!search) return true
  const text = prefix.replace(/^[+-]/, '')
  if (!search.includes('/')) return text.includes(search)
  const [searchIp = '', searchLength = ''] = search.split('/')
  if (!searchLength) return text.includes(search)
  const [ip = '', length = ''] = text.split('/')
  const searchBits = ipToBinary(searchIp)
  const bits = ipToBinary(ip)
  return searchBits.slice(0, Number(searchLength)) === bits.slice(0, Number(searchLength))
    || bits.slice(0, Number(length)) === searchBits.slice(0, Number(length))
}

export function rowsOfThree<T>(list: T[]) {
  const rows: T[][] = []
  for (let index = 0; index < list.length; index += 3) rows.push(list.slice(index, index + 3))
  return rows
}

function stack(name: string, color: string, roa: number, whois: number, roaSum: number, whoisSum: number) {
  return {
    name,
    type: 'bar' as const,
    stack: 'total',
    barWidth: '60%',
    itemStyle: { color },
    data: [
      { name: roa, sum: roaSum, itemStyle: undefined as { borderRadius: number[] } | undefined },
      { name: whois, sum: whoisSum, itemStyle: undefined as { borderRadius: number[] } | undefined }
    ]
  }
}

function roundTop(series: ReturnType<typeof stack>[], index: number) {
  const top = [...series].reverse().find(item => item.data[index]?.name)
  const point = top?.data[index] as { name: number, sum: number, itemStyle?: { borderRadius: number[] } } | undefined
  if (point?.name) point.itemStyle = { borderRadius: [5, 5, 0, 0] }
}

function lineSeries(model: TrendModel) {
  const wash = model.color === '#F5222D' ? '#f5222d' : model.color === '#52c41a' ? '#52c41a' : '#9254de'
  return {
    type: 'line' as const,
    smooth: true,
    symbolSize: 9,
    animation: false,
    label: { color: '#00000073', fontSize: 9, fontWeight: 400, lineHeight: 3 },
    data: model.points,
    lineStyle: { color: model.color },
    itemStyle: { color: model.color },
    areaStyle: {
      color: {
        type: 'linear' as const,
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          { offset: 0, color: `${wash}40` },
          { offset: 0.05, color: `${wash}40` },
          { offset: 0.99, color: `${wash}03` },
          { offset: 1, color: `${wash}03` }
        ]
      }
    }
  }
}

function markExtreme(points: Array<Record<string, unknown>>, target: number, kind: 'min' | 'max', label: 'compact' | 'minmax' | 'none', minValue?: number) {
  let index = points.findIndex(point => Number((point.value as unknown[])[1]) === target)
  if (kind === 'max' && minValue === target) index = Math.min(points.length - 1, index + 1)
  const point = points[index]
  if (!point) return
  point.label = {
    show: true,
    position: kind === 'min' && label === 'minmax' ? 'bottom' : 'top',
    color: '#00000073',
    fontSize: 9,
    formatter: () => label === 'minmax' ? `${kind === 'min' ? 'Min' : 'Max'}: ${target}` : compactNumber(target)
  }
  if (kind === 'min') point.itemStyle = { color: label === 'minmax' ? '#F5222D' : '#1890FF' }
}

function barInterval(length: number) {
  if (length <= 15) return 0
  if (length <= 30) return 1
  if (length <= 60) return 2
  if (length <= 90) return 3
  return 4
}

function expandIpv6(ipAddress: string) {
  let text = ipAddress
  if (text.includes('::')) {
    const missing = 8 - text.split(':').length + 1
    text = text.replace('::', `:${'0000:'.repeat(Math.max(missing, 0))}`)
  }
  return text.split(':').map(part => part.padStart(4, '0')).join(':')
}

function trimZero(value: number) {
  return value.toFixed(1).replace(/\.0$/, '')
}

function numberOf(value: unknown) {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

function recordOf(value: unknown) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}
