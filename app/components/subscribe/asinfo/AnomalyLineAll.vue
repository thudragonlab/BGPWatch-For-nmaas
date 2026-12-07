<script setup lang="ts">
import { getEvents } from '~/api/subscribe'
import {
  anomalyLineOption,
  anomalyLinePoints,
  asList,
  groupByDay,
  recentRange,
  type AnomalyLineSeries
} from '~/utils/asinfo'

const props = defineProps<{
  inputAsn?: string
  title: string
}>()

const loadAll = inject<(param: {
  prefixAnomalyTableData: unknown
  aresAnomalyTableData: unknown
  aresleakAnomalyTableData: unknown
}) => void>('loadingAllAnomalyData', () => {})
const toAnomalyTable = inject<(param: { anomalyType: string }) => void>('toAnomalyTable', () => {})

const names = ['Prefix Anomaly', 'Path Anomaly', 'RouteLeak']
const colors = ['#722ED1', '#1890FF', '#EB2E8F']
const paths = ['/events', '/get_path_hijack_events', '/get_path_leak_events']

const series = ref<AnomalyLineSeries[]>(names.map((name, index) => ({
  name,
  color: colors[index] || '#722ED1',
  points: []
})))
const empty = ref(true)
const option = computed(() => anomalyLineOption(series.value))

async function load(asn: string) {
  const [start, end] = recentRange()
  try {
    const bodies = await Promise.all(paths.map(path => getEvents(path, start, end, [asn])))
    const rows = bodies.map((body, index) => index === 0 ? asList(recordData(body)) : asList(body))
    loadAll({
      prefixAnomalyTableData: rows[0],
      aresAnomalyTableData: rows[1],
      aresleakAnomalyTableData: rows[2]
    })
    const grouped = rows.map(list => groupByDay(list))
    empty.value = grouped.every(list => list.every(item => Number(item.split('|')[1]) === 0))
    series.value = grouped.map((list, index) => ({
      name: names[index] || '',
      color: colors[index] || '#722ED1',
      points: anomalyLinePoints(list)
    }))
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
  <div class="as-info-line-all">
    <div class="as-info-block-title">{{ title }}</div>
    <div class="as-info-line-all-chart">
      <VChart :option="option" autoresize />
    </div>
    <button v-if="!empty" type="button" class="as-info-detail as-info-line-all-detail" @click="toAnomalyTable({ anomalyType: 'anomalyLineAll' })">Details</button>
  </div>
</template>
