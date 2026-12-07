<script setup lang="ts">
import { getBogonPrefixList, getRouteBogonHistoryStats } from '~/api/asinfo'
import { addCommas, firstRecord, historySeries, lineOption, stringList, trendModel, type TrendModel } from '~/utils/asinfo'

const props = defineProps<{
  inputAsn?: string
  title: string
  version: 'v4' | 'v6'
}>()

const toPrefixTable = inject<(param: { activeTable: string, prefixSelectorValue: string[][] }) => void>('toPrefixTable', () => {})
const model = ref<TrendModel>(trendModel(null, '#F5222D', 'minmax', true))
const prefixes = ref<string[]>([])
const option = computed(() => lineOption(model.value, {
  width: '90%',
  top: 20,
  bottom: 0,
  left: '5%',
  right: '5%',
  containLabel: true
}, true))
const length = computed(() => Math.max(addCommas(model.value.last).length, 5))

async function load(asn: string) {
  try {
    const list = record(await getBogonPrefixList(asn))
    const raw = stringList(props.version === 'v4' ? list.ipv4 : list.ipv6)
    prefixes.value = props.version === 'v4' ? pair(raw) : raw.slice(0, 3)
    const stats = firstRecord(await getRouteBogonHistoryStats(asn))
    const field = props.version === 'v4' ? 'bogon_ipv4_prefix_count' : 'bogon_ipv6_prefix_count'
    model.value = trendModel(historySeries(stats[field]), '#F5222D', 'minmax', true)
  } catch (error) {
    console.error(error)
  }
}

function pair(list: string[]) {
  const rows: string[] = []
  for (let index = 0; index < list.length && rows.length < 6; index += 2) {
    rows.push(list[index] || '')
    if (list[index + 1]) rows.push(list[index + 1])
  }
  return rows.filter(Boolean).slice(0, 4)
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
  <div class="as-info-bogon">
    <div class="as-info-bogon-chart" :class="{ 'is-full': model.empty }" :style="{ '--font-length': length }">
      <div class="as-info-block-title">{{ title }}</div>
      <div class="as-info-trend-value" :class="{ 'is-alert': model.last }">{{ addCommas(model.last) }}</div>
      <div class="as-info-bogon-plot">
        <VChart :option="option" autoresize />
      </div>
    </div>
    <div v-if="!model.empty" class="as-info-bogon-list">
      <div class="as-info-bogon-prefixes">
        <div v-for="prefix in prefixes.slice(0, 4)" :key="prefix" class="as-info-bogon-prefix" :title="prefix">{{ prefix }}</div>
      </div>
      <button type="button" class="as-info-detail" @click="toPrefixTable({ activeTable: 'prefixTable', prefixSelectorValue: [[version, 'Bogon']] })">Details</button>
    </div>
  </div>
</template>
