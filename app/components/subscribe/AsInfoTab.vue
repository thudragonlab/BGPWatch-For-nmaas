<script setup lang="ts">
import type { Component } from 'vue'
import { getDashboardConfig } from '~/api/asinfo'
import AnomalyEventTable from '~/components/subscribe/AnomalyEventTable.vue'
import AnomalyLineAll from '~/components/subscribe/asinfo/AnomalyLineAll.vue'
import AnomalyTrend from '~/components/subscribe/asinfo/AnomalyTrend.vue'
import AsInfoCard from '~/components/subscribe/asinfo/AsInfoCard.vue'
import BogonBlock from '~/components/subscribe/asinfo/BogonBlock.vue'
import DiffPrefixTable from '~/components/subscribe/asinfo/DiffPrefixTable.vue'
import DualTrend from '~/components/subscribe/asinfo/DualTrend.vue'
import HistoryTrend from '~/components/subscribe/asinfo/HistoryTrend.vue'
import IsavBlock from '~/components/subscribe/asinfo/IsavBlock.vue'
import OsavBlock from '~/components/subscribe/asinfo/OsavBlock.vue'
import PeerTable from '~/components/subscribe/asinfo/PeerTable.vue'
import PeersCount from '~/components/subscribe/asinfo/PeersCount.vue'
import PeerTrend from '~/components/subscribe/asinfo/PeerTrend.vue'
import PrefixCountTrend from '~/components/subscribe/asinfo/PrefixCountTrend.vue'
import PrefixLengthBlock from '~/components/subscribe/asinfo/PrefixLengthBlock.vue'
import PrefixTable from '~/components/subscribe/asinfo/PrefixTable.vue'
import RoaBlock from '~/components/subscribe/asinfo/RoaBlock.vue'
import {
  pathColumns,
  prefixColumns,
  searchPath,
  searchPrefix,
  type AnomalyRow
} from '~/utils/anomaly'
import {
  blockSpec,
  dashboardCells,
  DEFAULT_AS_INFO_LAYOUT,
  rememberDashboardLayout,
  savedDashboardLayout,
  type AsNameInfo,
  type ChartViewport,
  type DashboardCell,
  type DiffBundle,
  type PeerRow
} from '~/utils/asinfo'

const props = defineProps<{
  inputAsn?: string
  /** 未登录时不读用户看板，直接用默认 4×4。 */
  defaultLayout?: boolean
}>()

const views: Record<string, Component> = {
  asinfo: AsInfoCard,
  asinfomini: AsInfoCard,
  'path-length-avg': HistoryTrend,
  'prefix-anomaly': AnomalyTrend,
  'ares-anomaly': AnomalyTrend,
  'routeleak-anomaly': AnomalyTrend,
  'anomaly-line': AnomalyLineAll,
  'ipv4-prefix-count': PrefixCountTrend,
  'ipv6-prefix-count': PrefixCountTrend,
  'ip-prefix-count': DualTrend,
  'ipv4-address-size': HistoryTrend,
  'ipv6-address-size': HistoryTrend,
  'ip-address-size': DualTrend,
  'as-peer-change': PeerTrend,
  'ip-peers': PeersCount,
  'ip-prefix': PrefixLengthBlock,
  'ipv4-prefix': PrefixLengthBlock,
  'ipv6-prefix': PrefixLengthBlock,
  'ipv4-bogon-info': BogonBlock,
  'ipv6-bogon-info': BogonBlock,
  'ipv4-isav': IsavBlock,
  'ipv6-isav': IsavBlock,
  'ip-isav': IsavBlock,
  'ipv4-osav': OsavBlock,
  'ipv6-osav': OsavBlock,
  'ip-osav': OsavBlock,
  'ipv4-roa-whois': RoaBlock,
  'ipv6-roa-whois': RoaBlock,
  'ip-roa-whois': RoaBlock
}

const extras: Record<string, Record<string, unknown>> = {
  asinfo: { wide: true },
  'path-length-avg': { source: 'hops' },
  'prefix-anomaly': { kind: 'prefixAnomaly' },
  'ares-anomaly': { kind: 'aresAnomaly' },
  'routeleak-anomaly': { kind: 'aresleakAnomaly' },
  'ipv4-prefix-count': { version: 'v4' },
  'ipv6-prefix-count': { version: 'v6' },
  'ip-prefix-count': { kind: 'prefix-count' },
  'ipv4-address-size': { field: 'origin_ipv4_prefix_sum_24' },
  'ipv6-address-size': { field: 'origin_ipv6_prefix_sum_48' },
  'ip-address-size': { kind: 'address-size' },
  'ip-prefix': { version: 'all' },
  'ipv4-prefix': { version: 'v4' },
  'ipv6-prefix': { version: 'v6' },
  'ipv4-bogon-info': { version: 'v4' },
  'ipv6-bogon-info': { version: 'v6' },
  'ipv4-isav': { version: 'v4' },
  'ipv6-isav': { version: 'v6' },
  'ip-isav': { version: 'all' },
  'ipv4-osav': { version: 'v4' },
  'ipv6-osav': { version: 'v6' },
  'ip-osav': { version: 'all' },
  'ipv4-roa-whois': { version: 'v4' },
  'ipv6-roa-whois': { version: 'v6' },
  'ip-roa-whois': { version: 'all' }
}

const layout = ref<DashboardCell[] | null>(props.defaultLayout ? DEFAULT_AS_INFO_LAYOUT : savedDashboardLayout())
const activeTable = ref('prefixTable')
const selector = ref<string[][]>([])
const anchor = ref<HTMLElement | null>(null)
const prefixRows = ref<AnomalyRow[]>([])
const pathRows = ref<AnomalyRow[]>([])
const leakRows = ref<AnomalyRow[]>([])
const peerRows = ref<PeerRow[]>([])
const peerNames = ref<Record<string, AsNameInfo>>({})
const diffBundle = ref<DiffBundle>({
  ipv4: {},
  ipv6: {},
  diff: { v4: [], v6: [] },
  prefixList: [],
  options: []
})

const cells = computed(() => {
  const source = layout.value
  if (!source) return []
  const slots = Array.from({ length: 16 }, (_, index) => ({
    index,
    occupied: false,
    id: `blank-${index}`,
    title: '',
    view: undefined as Component | undefined,
    extra: {} as Record<string, unknown>,
    style: { gridArea: gridArea(index, 1, 1) }
  }))
  for (const cell of source) {
    if (!Number.isInteger(cell.comp_pos) || cell.comp_pos < 0 || cell.comp_pos > 15) continue
    if (cell.occupied) {
      slots[cell.comp_pos] = {
        ...slots[cell.comp_pos],
        occupied: true,
        id: `occupied-${cell.comp_pos}`,
        style: { gridArea: gridArea(cell.comp_pos, 1, 1) }
      }
      continue
    }
    const spec = blockSpec(cell.comp_id)
    slots[cell.comp_pos] = {
      index: cell.comp_pos,
      occupied: false,
      id: cell.comp_id || `blank-${cell.comp_pos}`,
      title: spec?.title || '',
      view: views[cell.comp_id],
      extra: extras[cell.comp_id] || {},
      style: { gridArea: gridArea(cell.comp_pos, spec?.width || 1, spec?.height || 1) }
    }
  }
  return slots
})

function gridArea(index: number, width: number, height: number) {
  const row = Math.floor(index / 4) + 1
  const column = (index % 4) + 1
  return `${row} / ${column} / ${row + height} / ${column + width}`
}

const anomalyOpen = ref(['prefix', 'routeleak', 'ares'])

function toPrefixTable(param: { prefixSelectorValue?: string[][] }) {
  activeTable.value = 'prefixTable'
  selector.value = param.prefixSelectorValue || []
  scrollDown()
}

function toAnomalyTable(param: { anomalyType?: string }) {
  const tables: Record<string, string> = {
    prefixAnomaly: 'prefixAnomalyTable',
    aresleakAnomaly: 'aresleakAnomalyTable',
    aresAnomaly: 'aresAnomalyTable',
    anomalyLineAll: 'anomalyTables'
  }
  activeTable.value = tables[param.anomalyType || ''] || 'prefixAnomalyTable'
  scrollDown()
}

function loadAnomalyData(param: { anomalyType?: string, data?: unknown }) {
  const rows = anomalyRows(param.data)
  if (param.anomalyType === 'prefixAnomaly') prefixRows.value = rows
  else if (param.anomalyType === 'aresAnomaly') pathRows.value = rows
  else if (param.anomalyType === 'aresleakAnomaly') leakRows.value = rows
}

function loadingAllAnomalyData(param: {
  prefixAnomalyTableData?: unknown
  aresAnomalyTableData?: unknown
  aresleakAnomalyTableData?: unknown
}) {
  prefixRows.value = anomalyRows(param.prefixAnomalyTableData)
  pathRows.value = anomalyRows(param.aresAnomalyTableData)
  leakRows.value = anomalyRows(param.aresleakAnomalyTableData)
}

function customEventHandler(param: { eventName: string, eventParam?: unknown }) {
  const event = record(param.eventParam)
  if (param.eventName === 'loadDiffPrefixData') {
    diffBundle.value = {
      ipv4: mapOf(event.ipv4),
      ipv6: mapOf(event.ipv6),
      diff: {
        v4: stringList(record(event.diff).v4),
        v6: stringList(record(event.diff).v6)
      },
      prefixList: stringList(event.prefixList),
      options: Array.isArray(event.options) ? event.options as DiffBundle['options'] : []
    }
    return
  }
  if (param.eventName === 'toDiffTable') {
    activeTable.value = 'diffPrefixTable'
    selector.value = Array.isArray(event.selector) ? event.selector as string[][] : []
    scrollDown()
    return
  }
  if (param.eventName === 'loadPeerData') {
    peerRows.value = Array.isArray(event.tableData) ? event.tableData as PeerRow[] : []
    peerNames.value = record(event.asNameInfoMap) as Record<string, AsNameInfo>
    return
  }
  if (param.eventName === 'toPeerTable') {
    activeTable.value = 'peerTable'
    scrollDown()
  }
}

function scrollDown() {
  nextTick(() => anchor.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}

function anomalyRows(value: unknown) {
  return Array.isArray(value) ? value.filter(isRow) : []
}

function isRow(value: unknown): value is AnomalyRow {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function mapOf(value: unknown) {
  const out: Record<string, string[]> = {}
  for (const [key, list] of Object.entries(record(value))) {
    if (Array.isArray(list)) out[key] = list.map(String)
  }
  return out
}

function stringList(value: unknown) {
  return Array.isArray(value) ? value.map(String) : []
}

function record(value: unknown) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

provide('toPrefixTable', toPrefixTable)
provide('toAnomalyTable', toAnomalyTable)
provide('loadAnomalyData', loadAnomalyData)
provide('loadingAllAnomalyData', loadingAllAnomalyData)
provide('customEventHandler', customEventHandler)

const viewport = ref<ChartViewport>({ height: 1080, width: 1920 })
function syncViewport() {
  viewport.value = { height: window.innerHeight, width: window.innerWidth }
}
provide('asInfoViewport', viewport)

onMounted(() => {
  syncViewport()
  window.addEventListener('resize', syncViewport)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', syncViewport)
})

onMounted(async () => {
  if (props.defaultLayout) return
  try {
    const saved = dashboardCells(await getDashboardConfig())
    layout.value = saved.length ? saved : DEFAULT_AS_INFO_LAYOUT
  } catch (error) {
    console.error(error)
    if (!layout.value) layout.value = DEFAULT_AS_INFO_LAYOUT
  }
  rememberDashboardLayout(layout.value)
})
</script>

<template>
  <div class="as-info-pane">
    <div v-if="!inputAsn" class="as-info-none">No Subscribed As</div>
    <template v-else>
      <div v-loading="!layout" class="as-info-grid">
        <div v-for="cell in cells" :key="`${cell.id}-${cell.index}`" class="as-info-cell" :class="{ 'is-occupied': cell.occupied }" :style="cell.style">
          <component :is="cell.view" v-if="cell.view" :input-asn="inputAsn" :title="cell.title" v-bind="cell.extra" />
        </div>
      </div>

      <div ref="anchor" class="as-info-below">
        <PrefixTable v-if="activeTable === 'prefixTable'" :input-asn="inputAsn" :selector="selector" @update:selector="selector = $event" />
        <DiffPrefixTable
          v-else-if="activeTable === 'diffPrefixTable'"
          :input-asn="inputAsn"
          :bundle="diffBundle"
          :selector="selector"
          @update:selector="selector = $event"
        />
        <PeerTable v-else-if="activeTable === 'peerTable'" :rows="peerRows" :names="peerNames" />
        <div v-else-if="activeTable === 'prefixAnomalyTable'" class="as-info-anomaly">
          <AnomalyEventTable :rows="prefixRows" :columns="prefixColumns()" :search-of="searchPrefix" />
        </div>
        <div v-else-if="activeTable === 'aresAnomalyTable'" class="as-info-anomaly">
          <AnomalyEventTable :rows="pathRows" :columns="pathColumns()" :search-of="searchPath" />
        </div>
        <div v-else-if="activeTable === 'aresleakAnomalyTable'" class="as-info-anomaly">
          <AnomalyEventTable :rows="leakRows" :columns="pathColumns()" :search-of="searchPath" />
        </div>
        <el-collapse v-else v-model="anomalyOpen" class="anomaly-collapse">
          <el-collapse-item name="prefix">
            <template #title><span class="collapse-title">Prefix Anomaly</span></template>
            <AnomalyEventTable :rows="prefixRows" :columns="prefixColumns()" :search-of="searchPrefix" />
          </el-collapse-item>
          <el-collapse-item name="routeleak">
            <template #title><span class="collapse-title">Route Leak Anomaly</span></template>
            <AnomalyEventTable :rows="leakRows" :columns="pathColumns()" :search-of="searchPath" :downloadable="false" />
          </el-collapse-item>
          <el-collapse-item name="ares">
            <template #title><span class="collapse-title">Path Anomaly</span></template>
            <AnomalyEventTable :rows="pathRows" :columns="pathColumns()" :search-of="searchPath" />
          </el-collapse-item>
        </el-collapse>
      </div>
    </template>
  </div>
</template>
