<script setup lang="ts">
import { getPeerList, getPeerStats, getPeerTypeDistribute } from '~/api/asinfo'
import { getAsInfoByList } from '~/api/subscribe'
import { lastDays, trendModel, type AsNameInfo, type PeerRow, type TrendModel } from '~/utils/asinfo'
import CountTrend from '~/components/subscribe/asinfo/CountTrend.vue'

const props = defineProps<{
  inputAsn?: string
  title: string
}>()

const customEventHandler = inject<(param: { eventName: string, eventParam?: unknown }) => void>('customEventHandler', () => {})
const model = ref<TrendModel>(trendModel(null, '#722ED1'))
const changes = ref({ add: 0, remove: 0 })

async function load(asn: string) {
  try {
    const stats = record(await getPeerStats(asn))
    const peerNum = Array.isArray(stats.peer_num) ? stats.peer_num : []
    const series = peerNum.length
      ? peerNum.slice(-7).map(item => Array.isArray(item) ? `${item[0]}|${item[1]}` : '')
      : lastDays().map(day => `${day}|0`)
    const peerList = record(record(stats.peer_list)[asn])
    const added = stringList(peerList.added_peers)
    const removed = stringList(peerList.removed_peers).map(peer => ({
      asn: peer,
      PeerType: 'Unknown',
      export: 0,
      import: 0,
      change: 'remove' as const
    }))
    changes.value = { add: added.length, remove: removed.length }
    const peers = await loadPeers(asn, removed, added)
    customEventHandler({
      eventName: 'loadPeerData',
      eventParam: peers
    })
    model.value = trendModel(series.filter(Boolean), '#722ED1')
  } catch (error) {
    console.error(error)
  }
}

async function loadPeers(asn: string, removed: PeerRow[], added: string[]) {
  const distribution = record(await getPeerTypeDistribute(asn))
  const types: Record<string, string> = {}
  mark(distribution.customer_prefixes, 'customer', types)
  mark(distribution.provider_prefixes, 'provider', types)
  mark(distribution.peer_prefixes, 'peer', types)
  const rows: PeerRow[] = []
  let names: Record<string, AsNameInfo> = {}
  for (const version of [4, 6]) {
    const peers = record(await getPeerList(asn, version))
    if (!record(peers.export_peers)) continue
    const table = new Map<string, PeerRow>()
    fill(record(record(peers.export_peers)[`ipv${version}`]), 'export', types, table)
    fill(record(record(peers.import_peers)[`ipv${version}`]), 'import', types, table)
    rows.push(...table.values())
    names = { ...names, ...await namesFor([...table.keys(), asn]) }
  }
  const seen = new Set<string>()
  let tableData = rows.filter((row) => {
    if (seen.has(row.asn)) return false
    seen.add(row.asn)
    return true
  })
  const addedRows = tableData.filter(row => added.includes(row.asn)).map(row => ({ ...row, change: 'add' as const }))
  tableData = [
    ...removed,
    ...addedRows,
    ...tableData.filter(row => !added.includes(row.asn))
  ]
  return { tableData, asNameInfoMap: names }
}

function openPeers() {
  customEventHandler({ eventName: 'toPeerTable', eventParam: { tableData: [], asNameInfoMap: {} } })
}

function mark(value: unknown, type: string, types: Record<string, string>) {
  if (!Array.isArray(value)) return
  for (const item of value) {
    const name = String(record(item).name ?? '')
    if (name) types[name] = type
  }
}

function fill(source: Record<string, unknown>, field: 'export' | 'import', types: Record<string, string>, table: Map<string, PeerRow>) {
  for (const [asn, count] of Object.entries(source)) {
    const row = table.get(asn) || { asn, PeerType: types[asn] || 'Unknown', export: 0, import: 0 }
    row[field] = Number(count) || 0
    table.set(asn, row)
  }
}

async function namesFor(asns: string[]) {
  const ids = asns.map(item => Number(item)).filter(item => Number.isFinite(item))
  const first = await readNames(ids.slice(0, 20))
  const rest = ids.length > 20 ? await readNames(ids.slice(20)) : {}
  return { ...first, ...rest }
}

async function readNames(ids: number[]) {
  if (!ids.length) return {}
  const body = await getAsInfoByList(ids)
  const out: Record<string, AsNameInfo> = {}
  for (const [key, value] of Object.entries(record(body))) {
    const info = record(value)
    out[key] = {
      name: stringOr(info.name),
      org: stringOr(info.org),
      country: stringOr(info.country),
      cone: Number(info.cone) || undefined
    }
  }
  return out
}

function stringList(value: unknown) {
  return Array.isArray(value) ? value.map(String) : []
}

function stringOr(value: unknown) {
  return typeof value === 'string' ? value : undefined
}

function record(value: unknown) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

watch(() => props.inputAsn, (asn) => {
  if (asn) load(asn)
})

onMounted(() => {
  if (props.inputAsn) load(props.inputAsn)
})
</script>

<template>
  <CountTrend :title="title" :model="model" :changes="changes" @changes="openPeers" />
</template>
