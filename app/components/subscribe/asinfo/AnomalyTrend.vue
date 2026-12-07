<script setup lang="ts">
import { getEvents } from '~/api/subscribe'
import { asList, groupByDay, recentRange, trendModel, type TrendModel } from '~/utils/asinfo'
import CountTrend from '~/components/subscribe/asinfo/CountTrend.vue'

const props = defineProps<{
  inputAsn?: string
  title: string
  kind: 'prefixAnomaly' | 'aresAnomaly' | 'aresleakAnomaly'
}>()

const loadAnomalyData = inject<(param: { anomalyType: string, data: unknown }) => void>('loadAnomalyData', () => {})
const toAnomalyTable = inject<(param: { anomalyType: string }) => void>('toAnomalyTable', () => {})

const model = ref<TrendModel>(trendModel(null, '#722ED1', 'compact', true))
const paths = {
  prefixAnomaly: '/events',
  aresAnomaly: '/get_path_hijack_events',
  aresleakAnomaly: '/get_path_leak_events'
}

async function load(asn: string) {
  const [start, end] = recentRange()
  try {
    const body = await getEvents(paths[props.kind], start, end, [asn])
    const rows = props.kind === 'prefixAnomaly' ? asList(recordData(body)) : asList(body)
    loadAnomalyData({ anomalyType: props.kind, data: rows })
    model.value = trendModel(groupByDay(rows), '#722ED1', 'compact', true)
  } catch (error) {
    console.error(error)
  }
}

function recordData(body: unknown) {
  if (body && typeof body === 'object' && 'data' in body) return (body as { data: unknown }).data
  return body
}

watch(() => props.inputAsn, (asn) => {
  if (asn) load(asn)
})

onMounted(() => {
  if (props.inputAsn) load(props.inputAsn)
})
</script>

<template>
  <CountTrend :title="title" :model="model" details @details="toAnomalyTable({ anomalyType: kind })" />
</template>
