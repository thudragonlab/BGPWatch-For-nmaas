export const ALL = 'All'

export const levelLow = 'low'
export const levelMiddle = 'middle'
export const levelHigh = 'high'

const item1 = 'item_1'
const item5 = 'item_5'
const itemGt5 = 'item_gt_5'

const ongoing = 'Ongoing'
const finish = 'Finish'
const hijack = 'Prefix Possible Hijack'
const subHijack = 'Prefix Possible SubHijack'

const notDone = 'Not done'
const noResult = 'No Result'
const notHijacking = 'Not Hijacking'
const lowPossible = 'Prefix Low Possibility'
const highPossible = 'Prefix High Possibility'

const pathLow = 'Path Low Possibility'
const pathMiddle = 'Path Middle Possibility'
const pathHigh = 'Path High Possibility'

const leakLow = 'low'
const leakMiddle = 'middle'
const leakHigh = 'high'

export const levelLabel: Record<string, string> = {
  [levelLow]: 'Low',
  [levelMiddle]: 'Middle',
  [levelHigh]: 'High'
}

export const statusLabel: Record<string, string> = {
  [ongoing]: 'Ongoing',
  [finish]: 'Finish'
}

export const eventTypeLabel: Record<string, string> = {
  [subHijack]: 'SubHijack',
  [hijack]: 'Hijack'
}

export const dataPlaneLabel: Record<string, string> = {
  [notDone]: 'Not Done',
  [noResult]: 'No Result',
  [notHijacking]: 'Not Hijack',
  [lowPossible]: 'Low Possible',
  [highPossible]: 'High Possible'
}

export const viewPointLabel: Record<string, string> = {
  [item1]: '<10 View Point',
  [item5]: '>10 View Point',
  [itemGt5]: '>50 View Point'
}

export const pathPossibleLabel: Record<string, string> = {
  [pathLow]: 'Low Possible',
  [pathMiddle]: 'Middle Possible',
  [pathHigh]: 'High Possible'
}

export const leakPossibleLabel: Record<string, string> = {
  [leakLow]: 'Low Possible',
  [leakMiddle]: 'Middle Possible',
  [leakHigh]: 'High Possible'
}

export const leakImpactLabel: Record<string, string> = {
  [item1]: '<100 prefix',
  [item5]: '<=1000 prefix',
  [itemGt5]: '>1000 prefix'
}

export const tone: Record<string, string> = {
  [levelLow]: '#99CC66',
  [levelMiddle]: '#E6A23C',
  [levelHigh]: '#FF3333',
  [notDone]: '#656565',
  [noResult]: '#0099FF',
  [highPossible]: '#FF3333',
  [lowPossible]: '#E6A23C',
  [pathHigh]: '#FF3333',
  [pathMiddle]: '#E6A23C',
  [pathLow]: '#99CC66',
  [notHijacking]: '#99CC66',
  [leakLow]: '#99CC66',
  [leakMiddle]: '#E6A23C',
  [leakHigh]: '#FF3333',
  [item1]: '#99CC66',
  [item5]: '#E6A23C',
  [itemGt5]: '#FF3333'
}

const apiName: Record<string, string> = {
  [highPossible]: 'High Possibility',
  [lowPossible]: 'Low Possibility',
  [noResult]: 'No Result',
  [notHijacking]: 'Not Hijacking',
  [notDone]: 'Not done',
  [levelHigh]: 'high',
  [levelLow]: 'low',
  [levelMiddle]: 'middle',
  [finish]: 'Finish',
  [ongoing]: 'Ongoing',
  [hijack]: 'Possible Hijack',
  [subHijack]: 'Possible SubHijack'
}

const viewPointTest: Record<string, (count: number) => boolean> = {
  [item1]: count => count < 10,
  [item5]: count => count >= 10 && count < 50,
  [itemGt5]: count => count >= 50
}

const leakImpactTest: Record<string, (count: number) => boolean> = {
  [item1]: count => count <= 100,
  [item5]: count => count > 100 && count <= 1000,
  [itemGt5]: count => count > 1000
}

const pathPossibleTest: Record<string, (distance: number) => boolean> = {
  [pathLow]: distance => distance <= 168,
  [pathMiddle]: distance => distance > 168 && distance <= 200,
  [pathHigh]: distance => distance > 200
}

const pathLevelTest: Record<string, (count: number) => boolean> = {
  [levelHigh]: count => count >= 5,
  [levelMiddle]: count => count > 0 && count < 5,
  [levelLow]: count => count === 0
}

export type AnomalyRow = Record<string, unknown>

export interface FilterOption {
  text: string
  value: string
}

export interface AnomalyColumn {
  prop: string
  label: string
  width?: string
  minWidth?: string
  sortable?: boolean
  fixed?: 'right'
  filters?: FilterOption[]
  dual?: boolean
  badgeFit?: 'full' | 'part'
  kind?: 'badge' | 'time' | 'duration' | 'prefixes' | 'html' | 'detail' | 'asn' | 'links'
  badgeKey?: (row: AnomalyRow) => string
  badgeText?: (row: AnomalyRow) => string
  text?: (row: AnomalyRow) => string
  html?: (row: AnomalyRow) => string
  prefixes?: (row: AnomalyRow) => unknown[]
  detail?: (row: AnomalyRow) => string
  linkText?: string
  reason?: (row: AnomalyRow) => string
  match?: (row: AnomalyRow, value: string, filters?: Record<string, string>) => boolean
  compare?: (a: AnomalyRow, b: AnomalyRow) => number
}

function optionsOf(labels: Record<string, string>): FilterOption[] {
  return Object.entries(labels).map(([value, text]) => ({ text, value }))
}

function includes(value: unknown, key: string) {
  return String(value ?? '').toLowerCase().includes(key.toLowerCase())
}

export function searchPrefix(row: AnomalyRow, search: string) {
  if (!search) return true
  const parts = search.toLowerCase().split(',')
  if (parts.length === 2) return String(row[parts[0]] ?? '') === parts[1]
  return includes(row.event_type, search) || includes(row.Description, search) || String(row.example_prefix ?? '').includes(search)
}

export function searchLeak(row: AnomalyRow, search: string) {
  if (!search) return true
  const asn = String(row.leak_asn ?? '')
  if (row.leak_asn_country) return asn.includes(search) || String(row.leak_asn_country).includes(search)
  return asn.includes(search)
}

export function searchPath(row: AnomalyRow, search: string) {
  if (!search) return true
  const parts = search.toLowerCase().split(',')
  if (parts.length === 2) return String(row[parts[0]] ?? '') === parts[1]
  return includes(row.event_type, search)
    || includes(row.affected_asn, search)
    || String(row.affected_prefix ?? '').includes(search)
    || JSON.stringify(row.suspicious_links_nation ?? '').includes(search)
    || JSON.stringify(row.suspicious_links ?? '').includes(search)
}

function countOf(value: unknown) {
  return Array.isArray(value) ? value.length : Number(value) || 0
}

function bucket(tests: Record<string, (value: number) => boolean>, value: number) {
  return Object.keys(tests).find(key => tests[key](value)) || ''
}

export function shiftTime(value: unknown, zoneHours: number) {
  if (value == null || value === '') return ''
  if (value === '-') return '-'
  const origin = new Date(String(value))
  if (Number.isNaN(origin.getTime())) return String(value)
  const date = new Date(origin.getTime() - zoneHours * 60 * 60000)
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

export function durationText(row: AnomalyRow) {
  if (row.end_time === '-') return '-'
  const duration = (new Date(String(row.end_time)).getTime() - new Date(String(row.start_time)).getTime()) / 1000
  if (!Number.isFinite(duration)) return ''
  const hours = Math.floor(duration / 3600)
  const minutes = Math.floor((duration % 3600) / 60)
  const seconds = Math.floor(duration % 60)
  return `${hours}:${minutes}:${seconds}`
}

function timeCompare(key: string) {
  return (a: AnomalyRow, b: AnomalyRow) => new Date(String(a[key] || 0)).getTime() - new Date(String(b[key] || 0)).getTime()
}

function durationCompare(a: AnomalyRow, b: AnomalyRow) {
  if (b.end_time === '-' && a.end_time !== '-') return -1
  if (b.end_time === '-' && a.end_time === '-') return 1
  const left = new Date(String(a.end_time)).getTime() - new Date(String(a.start_time)).getTime()
  const right = new Date(String(b.end_time)).getTime() - new Date(String(b.start_time)).getTime()
  return left - right
}

// function queryHref(path: string, query: unknown) {
//   if (typeof query === 'string') return query.startsWith('/') || query.startsWith('http') ? query : `${path}?${query}`
//   if (!query || typeof query !== 'object') return path
//   const params = new URLSearchParams()
//   for (const [key, value] of Object.entries(query as Record<string, unknown>)) {
//     if (value != null && value !== '') params.set(key, String(value))
//   }
//   const text = params.toString()
//   return text ? `${path}?${text}` : path
// }

const levelColumn = (match: AnomalyColumn['match'], badgeKey?: AnomalyColumn['badgeKey'], badgeText?: AnomalyColumn['badgeText']): AnomalyColumn => ({
  prop: 'level',
  label: 'Level',
  width: '130px',
  filters: optionsOf(levelLabel),
  kind: 'badge',
  badgeFit: 'full',
  badgeKey: badgeKey || (row => String(row.level ?? '')),
  badgeText: badgeText || (row => levelLabel[String(row.level ?? '')] || String(row.level ?? '')),
  reason: row => String(row.level_reason ?? ''),
  match
})

const timeColumns = (): AnomalyColumn[] => [
  { prop: 'start_time', label: 'Start Time', width: '210px', sortable: true, kind: 'time', compare: timeCompare('start_time') },
  { prop: 'end_time', label: 'End Time', width: '210px', sortable: true, kind: 'time', compare: timeCompare('end_time') },
  { prop: 'duration', label: 'Duration', width: '130px', sortable: true, text: durationText, compare: durationCompare }
]

export function prefixColumns(): AnomalyColumn[] {
  return [
    {
      prop: 'event_type',
      label: 'Event Type',
      width: '230px',
      dual: true,
      match: (row, _value, filters) => matchPrefixType(row, filters?.status || ALL, filters?.event_type || ALL)
    },
    levelColumn((row, value) => matchPrefixLevel(row, value)),
    {
      prop: 'data-plane-detection',
      label: 'Data Plane',
      width: '180px',
      filters: optionsOf(dataPlaneLabel),
      kind: 'badge',
      badgeFit: 'part',
      badgeKey: (row) => {
        const raw = String(row['data-plane-detection'] ?? '')
        return Object.keys(apiName).find(key => apiName[key] === raw) || raw
      },
      badgeText: (row) => {
        const raw = String(row['data-plane-detection'] ?? '')
        const key = Object.keys(apiName).find(name => apiName[name] === raw)
        return (key && dataPlaneLabel[key]) || raw
      },
      match: (row, value) => value === ALL || row['data-plane-detection'] === apiName[value]
    },
    {
      prop: 'hijack_vp_count',
      label: 'Impact Range',
      width: '190px',
      filters: optionsOf(viewPointLabel),
      kind: 'badge',
      badgeFit: 'full',
      badgeKey: row => bucket(viewPointTest, countOf(row.hijack_vp_count)),
      badgeText: row => viewPointLabel[bucket(viewPointTest, countOf(row.hijack_vp_count))] || '',
      match: (row, value) => value === ALL || viewPointTest[value]?.(countOf(row.hijack_vp_count))
    },
    { prop: 'Description', label: 'Event Info', minWidth: '280px', kind: 'html', html: row => String(row.Description ?? '') },
    {
      prop: 'prefix_num',
      label: 'Prefix Num',
      width: '130px',
      sortable: true,
      kind: 'prefixes',
      prefixes: row => Array.isArray(row.prefix_list) ? row.prefix_list : [],
      compare: (a, b) => countOf(a.prefix_list) - countOf(b.prefix_list)
    },
    { prop: 'example_prefix', label: 'Prefix Example', width: '210px', kind: 'html', html: row => String(row.example_prefix ?? '') },
    ...timeColumns()
    // { prop: 'detail', label: 'Detail', width: '90px', fixed: 'right', kind: 'detail', detail: row => queryHref('/routeMonitorDetail2', row.detail_param) }
  ]
}

export function leakColumns(): AnomalyColumn[] {
  return [
    {
      prop: 'event_type',
      label: 'Event Type',
      width: '200px',
      filters: optionsOf(statusLabel),
      text: row => String(row.event_type ?? row.status ?? ''),
      match: (row, value) => value === ALL || row.status === value
    },
    levelColumn((row, value) => value === ALL || row.level === value),
    {
      prop: 'possible',
      label: 'Possible',
      width: '180px',
      filters: optionsOf(leakPossibleLabel),
      kind: 'badge',
      badgeFit: 'part',
      badgeKey: row => String(row.possible ?? ''),
      badgeText: row => leakPossibleLabel[String(row.possible ?? '')] || String(row.possible ?? ''),
      match: (row, value) => value === ALL || row.possible === value
    },
    {
      prop: 'impact_range',
      label: 'Impact Range',
      width: '190px',
      filters: optionsOf(leakImpactLabel),
      kind: 'badge',
      badgeFit: 'full',
      badgeKey: row => bucket(leakImpactTest, Number(row.prefix_count) || 0),
      badgeText: row => leakImpactLabel[bucket(leakImpactTest, Number(row.prefix_count) || 0)] || '',
      match: (row, value) => value === ALL || !!leakImpactTest[value]?.(Number(row.prefix_count) || 0)
    },
    {
      prop: 'leak_asn',
      label: 'Leak ASN',
      width: '160px',
      sortable: true,
      kind: 'asn',
      compare: (a, b) => Number(a.leak_asn) - Number(b.leak_asn)
    },
    {
      prop: 'prefix_count',
      label: 'Prefixes',
      width: '130px',
      sortable: true,
      text: row => String(row.prefix_count ?? ''),
      compare: (a, b) => Number(a.prefix_count) - Number(b.prefix_count)
    },
    ...timeColumns()
    // { prop: 'detail', label: 'Detail', width: '90px', fixed: 'right', kind: 'detail', linkText: 'detail', detail: row => queryHref('/route-leak-detail', row.detail_url) }
  ]
}

export function pathColumns(): AnomalyColumn[] {
  return [
    {
      prop: 'event_type',
      label: 'Event Type',
      width: '220px',
      filters: optionsOf(statusLabel),
      match: (row, value) => value === ALL || String(row.event_type ?? '').includes(apiName[value] || value)
    },
    levelColumn(
      (row, value) => value === ALL || bucket(pathLevelTest, countOf(row.domain)) === value,
      row => bucket(pathLevelTest, countOf(row.domain)),
      row => levelLabel[bucket(pathLevelTest, countOf(row.domain))] || ''
    ),
    {
      prop: 'possible',
      label: 'Possible',
      width: '180px',
      filters: optionsOf(pathPossibleLabel),
      kind: 'badge',
      badgeFit: 'part',
      badgeKey: row => bucket(pathPossibleTest, Number(row.edit_distance) || 0),
      badgeText: row => pathPossibleLabel[bucket(pathPossibleTest, Number(row.edit_distance) || 0)] || '',
      match: (row, value) => value === ALL || bucket(pathPossibleTest, Number(row.edit_distance) || 0) === value
    },
    {
      prop: 'impact_range',
      label: 'Impact Range',
      width: '190px',
      filters: optionsOf(viewPointLabel),
      kind: 'badge',
      badgeFit: 'full',
      badgeKey: row => bucket(viewPointTest, Number(row.vp_count) || 0),
      badgeText: row => viewPointLabel[bucket(viewPointTest, Number(row.vp_count) || 0)] || '',
      match: (row, value) => value === ALL || !!viewPointTest[value]?.(Number(row.vp_count) || 0)
    },
    { prop: 'affected_asn', label: 'Affected ASN', width: '160px' },
    { prop: 'affected_prefix', label: 'Affected Prefix', width: '180px' },
    {
      prop: 'prefix_num',
      label: 'Prefix Num',
      width: '140px',
      sortable: true,
      kind: 'prefixes',
      prefixes: row => Array.isArray(row.prefix_list) ? row.prefix_list : [],
      compare: (a, b) => countOf(a.prefix_list) - countOf(b.prefix_list)
    },
    { prop: 'suspicious_links', label: 'Suspicious Links', minWidth: '200px', kind: 'links' },
    ...timeColumns()
    // {
    //   prop: 'detail',
    //   label: 'Detail',
    //   width: '90px',
    //   fixed: 'right',
    //   kind: 'detail',
    //   detail: row => queryHref('/ares-detail', { event_id: row.event_id, event_type: row.event_type })
    // }
  ]
}

export function matchPrefixType(row: AnomalyRow, status: string, eventType: string) {
  const typeOk = eventType === ALL || String(row.event_type ?? '').includes(apiName[eventType] || eventType)
  if (!typeOk) return false
  if (status === ALL) return true
  const parts = String(row.event_type ?? '').split(' ')
  return status === ongoing ? parts.includes(statusLabel[ongoing]) : !parts.includes(statusLabel[ongoing])
}

export function matchPrefixLevel(row: AnomalyRow, level: string) {
  return level === ALL || String(row.level ?? '').toLowerCase().includes(level.toLowerCase())
}

export const prefixStatusOptions = [{ label: ALL, value: ALL }, ...optionsOf(statusLabel).map(item => ({ label: item.text, value: item.value }))]
export const prefixTypeOptions = [{ label: ALL, value: ALL }, ...optionsOf(eventTypeLabel).map(item => ({ label: item.text, value: item.value }))]
