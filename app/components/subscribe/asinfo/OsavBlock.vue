<script setup lang="ts">
import { getOsavByAsn, getPrefixList } from '~/api/asinfo'
import { addCommas, isavPieOption, prefixBundle, stringList, type ChartViewport } from '~/utils/asinfo'

const props = defineProps<{
  inputAsn?: string
  title: string
  version: 'v4' | 'v6' | 'all'
}>()

const counts = reactive({ loop: 0, normal: 0 })
const pie = ref<Array<{ name: string, value: number, itemStyle?: { color: string } }>>([])
const empty = computed(() => !pie.value.length || pie.value.every(item => item.value === 0))
const viewport = inject<Ref<ChartViewport>>('asInfoViewport', ref({ height: 1080, width: 1920 }))
const option = computed(() => isavPieOption(pie.value, viewport.value, 'OSAV'))

async function load(asn: string) {
  try {
    const bundle = prefixBundle(await getPrefixList(asn))
    let marked: string[] = []
    try {
      marked = osavPrefixes(await getOsavByAsn(asn))
    } catch (error) {
      console.error(error)
    }
    const loop = props.version === 'v4'
      ? marked.filter(item => !item.includes(':'))
      : props.version === 'v6'
        ? marked.filter(item => item.includes(':'))
        : marked
    const owned = props.version === 'v4'
      ? Object.values(bundle.ipv4).flat()
      : props.version === 'v6'
        ? Object.values(bundle.ipv6).flat()
        : bundle.prefixList
    const seen = new Set(loop)
    counts.loop = loop.length
    counts.normal = owned.filter(item => !seen.has(item)).length
    pie.value = [
      { name: 'Normal', value: counts.normal, itemStyle: { color: '#52c41a' } },
      { name: 'NO OSAV', value: counts.loop, itemStyle: { color: '#ff4d4f' } }
    ]
  } catch (error) {
    console.error(error)
  }
}

function osavPrefixes(body: unknown) {
  const row = Array.isArray(body) ? body[0] : body
  const record = row && typeof row === 'object' && !Array.isArray(row) ? row as Record<string, unknown> : {}
  return stringList(record.osav_prefixes)
}

watch(() => props.inputAsn, (asn) => {
  if (asn) load(asn)
})

onMounted(() => {
  if (props.inputAsn) load(props.inputAsn)
})
</script>

<template>
  <div v-if="empty" class="as-info-empty-block">
    <div class="as-info-block-title">{{ title }}</div>
    <div class="as-info-empty-text">No data</div>
  </div>
  <div v-else class="as-info-split is-isav">
    <div class="as-info-split-copy is-narrow">
      <div class="as-info-block-title">{{ title }}</div>
      <div class="as-info-mini-table">
        <div class="as-info-mini-head"><span>OSAV Situation</span><span>Count</span></div>
        <div class="as-info-mini-row is-red"><span>NO OSAV</span><span>{{ addCommas(counts.loop) }}</span></div>
        <div class="as-info-mini-row is-green"><span>Normal</span><span>{{ addCommas(counts.normal) }}</span></div>
      </div>
    </div>
    <div class="as-info-split-chart">
      <VChart :option="option" autoresize />
    </div>
  </div>
</template>
