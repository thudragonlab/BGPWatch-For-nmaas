<script setup lang="ts">
import { getPeerList, getPeerTypeDistribute } from '~/api/asinfo'
import { peerBarOption, type ChartViewport, type PeerCountPoint } from '~/utils/asinfo'

const props = defineProps<{
  inputAsn?: string
  title: string
}>()

const kinds = ['Peer', 'Provider', 'Customer', 'Unknown'] as const
const labels: Record<string, string> = {
  self: 'Self',
  peer: 'Peer',
  provider: 'Provider',
  customer: 'Customer',
  Unknown: 'Unknown'
}

const ipv4 = ref<PeerCountPoint[]>(blank())
const ipv6 = ref<PeerCountPoint[]>(blank())
const viewport = inject<Ref<ChartViewport>>('asInfoViewport', ref({ height: 1080, width: 1920 }))
const ipv4Option = computed(() => peerBarOption(ipv4.value, viewport.value))
const ipv6Option = computed(() => peerBarOption(ipv6.value, viewport.value))

async function load(asn: string) {
  try {
    const distribution = record(await getPeerTypeDistribute(asn))
    const types: Record<string, string> = {}
    mark(distribution.customer_prefixes, 'customer', types)
    mark(distribution.provider_prefixes, 'provider', types)
    mark(distribution.peer_prefixes, 'peer', types)
    ipv4.value = await counts(asn, 4, types)
    ipv6.value = await counts(asn, 6, types)
  } catch (error) {
    console.error(error)
  }
}

async function counts(asn: string, version: number, types: Record<string, string>) {
  const peers = record(await getPeerList(asn, version))
  const tally = Object.fromEntries(kinds.map(kind => [kind, 0])) as Record<string, number>
  if (!record(peers.export_peers)) return blank(tally)
  const seen = new Set<string>()
  collect(record(record(peers.export_peers)[`ipv${version}`]), types, seen, tally)
  collect(record(record(peers.import_peers)[`ipv${version}`]), types, seen, tally)
  return blank(tally)
}

function collect(source: Record<string, unknown>, types: Record<string, string>, seen: Set<string>, tally: Record<string, number>) {
  for (const asn of Object.keys(source)) {
    if (seen.has(asn)) continue
    seen.add(asn)
    const label = labels[types[asn] || 'Unknown']
    if (label && label !== 'Self') tally[label] = (tally[label] || 0) + 1
  }
}

function blank(tally?: Record<string, number>): PeerCountPoint[] {
  return kinds.map(name => ({ name, value: tally?.[name] || 0 }))
}

function mark(value: unknown, type: string, types: Record<string, string>) {
  if (!Array.isArray(value)) return
  for (const item of value) {
    const name = String(record(item).name ?? '')
    if (name) types[name] = type
  }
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
  <div class="as-info-peers">
    <div class="as-info-peers-titles">
      <div class="as-info-block-title">IPv4 Peers</div>
      <div class="as-info-block-title">IPv6 Peers</div>
    </div>
    <div class="as-info-peers-charts">
      <div class="as-info-peers-chart">
        <VChart :option="ipv4Option" autoresize />
      </div>
      <div class="as-info-peers-chart">
        <VChart :option="ipv6Option" autoresize />
      </div>
    </div>
  </div>
</template>
