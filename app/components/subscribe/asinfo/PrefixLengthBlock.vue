<script setup lang="ts">
import { getPrefixList } from '~/api/asinfo'
import { addCommas, prefixBarOption, prefixBundle, type ChartViewport } from '~/utils/asinfo'

const props = defineProps<{
  inputAsn?: string
  title: string
  version: 'v4' | 'v6' | 'all'
}>()

const toPrefixTable = inject<(param: { activeTable: string, prefixSelectorValue: string[][] }) => void>('toPrefixTable', () => {})
const groups = ref<Record<string, string[]>>({})
const empty = computed(() => !Object.values(groups.value).some(list => list.length))
const top = computed(() => Object.keys(groups.value)
  .sort((left, right) => (groups.value[right]?.length || 0) - (groups.value[left]?.length || 0))
  .slice(0, 3))
const viewport = inject<Ref<ChartViewport>>('asInfoViewport', ref({ height: 1080, width: 1920 }))
const option = computed(() => prefixBarOption(groups.value, viewport.value))

async function load(asn: string) {
  try {
    const bundle = prefixBundle(await getPrefixList(asn))
    if (props.version === 'v4') groups.value = withoutBogon(bundle.ipv4)
    else if (props.version === 'v6') groups.value = withoutBogon(bundle.ipv6)
    else groups.value = { ...withoutBogon(bundle.ipv4), ...withoutBogon(bundle.ipv6) }
  } catch (error) {
    console.error(error)
  }
}

function withoutBogon(source: Record<string, string[]>) {
  const next = { ...source }
  delete next.Bogon
  return next
}

function lengthLabel(key: string) {
  return Number.isNaN(Number(key)) ? 'Bogon' : `/${key}`
}

function open() {
  const version = props.version === 'v6' ? 'v6' : 'v4'
  const selector = props.version === 'all'
    ? []
    : Object.keys(groups.value).map(prefix => [version, prefix])
  toPrefixTable({ activeTable: 'prefixTable', prefixSelectorValue: selector })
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
  <div v-else class="as-info-split is-prefix">
    <div class="as-info-split-copy">
      <div class="as-info-block-title">{{ title }}</div>
      <div class="as-info-mini-table">
        <div class="as-info-mini-head"><span>Prefix Length</span><span>Count</span></div>
        <div v-for="key in top" :key="key" class="as-info-mini-row">
          <span>{{ lengthLabel(key) }}</span>
          <span>{{ addCommas(groups[key]?.length || 0) }}</span>
        </div>
      </div>
      <button type="button" class="as-info-detail" @click="open">Details</button>
    </div>
    <div class="as-info-split-chart">
      <VChart :option="option" autoresize />
    </div>
  </div>
</template>
