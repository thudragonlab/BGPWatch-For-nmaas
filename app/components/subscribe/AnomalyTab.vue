<script setup lang="ts">
import { ElMessageBox } from 'element-plus'
import { errorText } from '~/composables/useFeedback'
import { getEvents } from '~/api/subscribe'
import AnomalyEventTable from '~/components/subscribe/AnomalyEventTable.vue'
import {
  leakColumns,
  pathColumns,
  prefixColumns,
  searchLeak,
  searchPath,
  searchPrefix,
  type AnomalyRow
} from '~/utils/anomaly'

const props = defineProps<{
  subscribedAsList: Array<{ _id: string | number }>
  defaultStart: number
  defaultEnd: number
}>()

const route = useRoute()
const open = ref(['prefix', 'routeleak', 'ares'])
const search = ref('')
const zone = ref(0)
const picked = ref<number[]>([])
const prefixRows = ref<AnomalyRow[]>([])
const leakRows = ref<AnomalyRow[]>([])
const pathRows = ref<AnomalyRow[]>([])
const loading = ref(false)

const defaultRange = computed(() => {
  const queryStart = Number(route.query.st)
  const queryEnd = Number(route.query.et)
  if (queryStart && queryEnd) return [new Date(queryStart), new Date(queryEnd)]
  return [new Date(props.defaultStart), new Date(props.defaultEnd)]
})

function range() {
  const queryStart = Number(route.query.st)
  const queryEnd = Number(route.query.et)
  if (queryStart && queryEnd) return [queryStart, queryEnd]
  return picked.value
}

function rowsOf(body: unknown, key?: string) {
  if (Array.isArray(body)) return body.filter(isRow)
  if (body && typeof body === 'object') {
    const record = body as Record<string, unknown>
    if (key && Array.isArray(record[key])) return record[key].filter(isRow)
    if (Array.isArray(record.data)) return record.data.filter(isRow)
    if (Array.isArray(record.result)) return record.result.filter(isRow)
  }
  return []
}

function isRow(value: unknown): value is AnomalyRow {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

const panels = [
  { name: 'prefix', title: 'Prefix Anomaly', rows: prefixRows, columns: prefixColumns(), searchOf: searchPrefix, downloadable: true },
  { name: 'routeleak', title: 'Route Leak Anomaly', rows: leakRows, columns: leakColumns(), searchOf: searchLeak, downloadable: false },
  { name: 'ares', title: 'Path Anomaly', rows: pathRows, columns: pathColumns(), searchOf: searchPath, downloadable: true }
]

async function load() {
  const ids = props.subscribedAsList.map(item => item._id)
  if (!ids.length) {
    prefixRows.value = []
    leakRows.value = []
    pathRows.value = []
    return
  }
  const [st, et] = range()
  if (!st || !et) return
  loading.value = true
  prefixRows.value = []
  leakRows.value = []
  pathRows.value = []
  try {
    const [prefix, leak, path] = await Promise.all([
      getEvents('/events', st, et, ids),
      getEvents('/get_route_leak_events', st, et, ids),
      getEvents('/get_path_hijack_events', st, et, ids)
    ])
    if (prefix && typeof prefix === 'object' && (prefix as { limit?: unknown }).limit) {
      await ElMessageBox.alert('Data exceeds maximum limit, returning 10000 records!', '', { confirmButtonText: 'OK' })
    }
    prefixRows.value = rowsOf(prefix, 'data')
    leakRows.value = rowsOf(leak, 'result')
    pathRows.value = rowsOf(path)
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

function onTimeChange(next: number[]) {
  picked.value = next
  load().catch(error => console.error(errorText(error)))
}

function onZoneChange(next: number) {
  zone.value = next
}

watch(() => props.subscribedAsList, () => {
  if (picked.value.length === 2) load().catch(error => console.error(errorText(error)))
}, { deep: true })

onMounted(() => {
  const content = route.query.searchContent
  if (typeof content === 'string') search.value = content
})
</script>

<template>
  <div class="anomaly-pane">
    <div class="anomaly-filter">
      <TimeZone
        show-label
        :default-date-time="defaultRange"
        @change="onTimeChange"
        @change-date-zone="onZoneChange"
      />
      <label class="anomaly-search">
        <span>Search event</span>
        <el-input v-model="search" clearable placeholder="Search key" />
      </label>
    </div>
    <el-collapse v-model="open" class="anomaly-collapse">
      <el-collapse-item
        v-for="(panel, index) in panels"
        :key="panel.name"
        :name="panel.name"
        :class="`tone-${index + 1}`"
      >
        <template #title>
          <span class="collapse-title">{{ panel.title }}</span>
        </template>
        <div class="table-wrapper">
          <AnomalyEventTable
            :rows="panel.rows.value"
            :columns="panel.columns"
            :loading="loading"
            :zone="zone"
            :search="search"
            :search-of="panel.searchOf"
            :downloadable="panel.downloadable"
          />
        </div>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>
