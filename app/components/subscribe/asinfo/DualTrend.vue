<script setup lang="ts">
import { getRouteHistoryStats } from '~/api/asinfo'
import { addCommas, firstRecord, historySeries, lineOption, trendModel, type TrendModel } from '~/utils/asinfo'

const props = defineProps<{
  inputAsn?: string
  title: string
  kind: 'prefix-count' | 'address-size'
}>()

const fields = {
  'prefix-count': [
    ['IPv4 Prefix Count', 'origin_ipv4_prefix_count'],
    ['IPv6 Prefix Count', 'origin_ipv6_prefix_count']
  ],
  'address-size': [
    ['IPv4 Address Size', 'origin_ipv4_prefix_sum_24'],
    ['IPv6 Address Size', 'origin_ipv6_prefix_sum_48']
  ]
} as const

const panels = ref<Array<{ title: string, model: TrendModel }>>(blank())

const grid = computed(() => ({
  width: '95%',
  left: '2%',
  right: '2%',
  top: props.kind === 'prefix-count' ? '15%' : 20,
  bottom: '0%',
  containLabel: true
}))

function blank() {
  return fields[props.kind].map(([title]) => ({
    title,
    model: trendModel(null, '#722ED1')
  }))
}

function optionOf(model: TrendModel) {
  return lineOption(model, grid.value)
}

function lengthOf(model: TrendModel) {
  return Math.max(addCommas(model.last).length, 5)
}

async function load(asn: string) {
  try {
    const row = firstRecord(await getRouteHistoryStats(asn))
    panels.value = fields[props.kind].map(([title, field]) => ({
      title,
      model: withMax(trendModel(historySeries(row[field]), '#722ED1'))
    }))
  } catch (error) {
    console.error(error)
  }
}

function withMax(model: TrendModel) {
  if (model.empty || model.points.length <= 1) return model
  const counts = model.points.map(point => Number((point.value as unknown[])[1]))
  const minValue = Math.min(...counts)
  const maxValue = Math.max(...counts)
  let index = model.points.findIndex(point => Number((point.value as unknown[])[1]) === maxValue)
  if (minValue === maxValue) index = Math.min(model.points.length - 1, index + 1)
  const point = model.points[index]
  if (point) {
    point.itemStyle = { color: '#EB2E8F' }
    point.symbol = 'circle'
    point.symbolSize = 12
  }
  return model
}

watch(() => props.inputAsn, (asn) => {
  if (asn) load(asn)
})

onMounted(() => {
  if (props.inputAsn) load(props.inputAsn)
})
</script>

<template>
  <div class="as-info-dual">
    <div v-for="panel in panels" :key="panel.title" class="as-info-dual-pane" :style="{ '--font-length': lengthOf(panel.model) }">
      <div>
        <div class="as-info-block-title">{{ panel.title }}</div>
        <div class="as-info-dual-value">{{ addCommas(panel.model.last) }}</div>
      </div>
      <div class="as-info-dual-chart">
        <VChart :option="optionOf(panel.model)" autoresize />
      </div>
    </div>
  </div>
</template>
