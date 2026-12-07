<script setup lang="ts">
import { message } from '~/composables/useFeedback'

const props = withDefaults(defineProps<{
  showLabel?: boolean
  overTip?: string
  pickerType?: 'daterange' | 'datetimerange' | 'monthrange'
  diffDaysLimit?: number
  hiddenDate?: boolean
  hiddenTimeZone?: boolean
  disableDateRangeFunc?: (time: Date) => boolean
  defaultDateTime?: Array<Date | string>
}>(), {
  showLabel: false,
  overTip: 'Time range cannot exceed {diffDaysLimit} days. End date has been automatically adjusted.',
  pickerType: 'datetimerange',
  diffDaysLimit: -1,
  hiddenDate: false,
  hiddenTimeZone: false,
  disableDateRangeFunc: () => false,
  defaultDateTime: () => []
})

const emit = defineEmits<{
  change: [range: number[]]
  changeDateZone: [zone: number, range: number[]]
}>()

const localOffset = Math.trunc(new Date().getTimezoneOffset() / 60)
const zoneOptions = [
  ['GMT+12', -12],
  ['GMT+11', -11],
  ['GMT+10', -10],
  ['GMT+9', -9],
  ['GMT+8', -8],
  ['GMT+7', -7],
  ['GMT+6', -6],
  ['GMT+5', -5],
  ['GMT+4', -4],
  ['GMT+3', -3],
  ['GMT+2', -2],
  ['GMT+1', -1],
  ['GMT', 0],
  ['GMT-1', 1],
  ['GMT-2', 2],
  ['GMT-3', 3],
  ['GMT-4', 4],
  ['GMT-5', 5],
  ['GMT-6', 6],
  ['GMT-7', 7],
  ['GMT-8', 8],
  ['GMT-9', 9],
  ['GMT-10', 10],
  ['GMT-11', 11]
].map(([label, value]) => ({
  label: String(label),
  value: Number(value) - localOffset
}))

const dataZone = ref(0)
const showTime = ref<[Date, Date]>(initialRange())
const defaultTime: [Date, Date] = [
  new Date(2000, 0, 1, 0, 0, 0),
  new Date(2000, 0, 1, 0, 0, 0)
]
let emitTimer: ReturnType<typeof setTimeout> | null = null
let adjusting = false

function toDate(value: Date | string) {
  return value instanceof Date ? new Date(value.getTime()) : new Date(value)
}

function initialRange(): [Date, Date] {
  if (props.defaultDateTime.length >= 2) {
    return [toDate(props.defaultDateTime[0]), toDate(props.defaultDateTime[1])]
  }
  const end = new Date()
  const start = new Date()
  start.setDate(end.getDate() - 7)
  return [start, end]
}

function timestamps() {
  const [start, end] = showTime.value
  const shift = dataZone.value * 60 * 60 * 1000
  return [start.getTime() + shift, end.getTime() + shift]
}

function publish() {
  const range = timestamps()
  emit('change', range)
  return range
}

function onPickerChange(value: [Date, Date] | null) {
  if (adjusting) return
  if (!value || value.length < 2 || !value[0] || !value[1]) {
    emit('change', [])
    return
  }
  const [start] = value
  let end = value[1]
  if (props.diffDaysLimit > 0) {
    const diffDays = Math.ceil(Math.abs(end.getTime() - start.getTime()) / 86400000)
    if (diffDays > props.diffDaysLimit) {
      const adjusted = new Date(start)
      adjusted.setDate(start.getDate() + props.diffDaysLimit)
      end = adjusted
      adjusting = true
      showTime.value = [start, adjusted]
      adjusting = false
      message(props.overTip.replaceAll('{diffDaysLimit}', String(props.diffDaysLimit)))
    }
  }
  publish()
}

function selectDateZone() {
  const range = publish()
  emit('changeDateZone', dataZone.value, range)
}

onMounted(() => {
  emitTimer = setTimeout(() => {
    publish()
  }, 100)
})

onBeforeUnmount(() => {
  if (emitTimer) clearTimeout(emitTimer)
})
</script>

<template>
  <div class="time-zone">
    <ClientOnly>
      <div v-if="!hiddenTimeZone" class="field">
        <span v-if="showLabel">Time zone</span>
        <el-select v-model="dataZone" class="zone-select" @change="selectDateZone">
          <el-option
            v-for="item in zoneOptions"
            :key="item.label"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </div>
      <div v-if="!hiddenDate" class="field">
        <span v-if="showLabel">Time period (by Start Time)</span>
        <el-date-picker
          v-model="showTime"
          :type="pickerType"
          range-separator="-"
          start-placeholder="start-time"
          end-placeholder="end-time"
          :default-time="defaultTime"
          :disabled-date="disableDateRangeFunc"
          :clearable="false"
          unlink-panels
          @change="onPickerChange"
        />
      </div>
    </ClientOnly>
  </div>
</template>

<style scoped>
.time-zone {
  display: flex;
  align-items: flex-end;
  background: #fff;
}

.field {
  margin-right: 10px;
  text-align: left;
}

.field span {
  display: block;
  margin-bottom: 8px;
  color: #606266;
  font-size: 14px;
}

.zone-select {
  width: 140px;
}

.field :deep(.el-date-editor--datetimerange) {
  width: 380px;
}

.field :deep(.el-date-editor--daterange) {
  width: 280px;
}
</style>
