<script setup lang="ts">
import { ElMessage } from 'element-plus'
import { QuestionFilled } from '@element-plus/icons-vue'
import { errorText } from '~/composables/useFeedback'
import { exportWeekReport } from '~/api/subscribe'
import SubscribeModal from '~/components/subscribe/SubscribeModal.vue'

const props = defineProps<{
  subscribedAsList: Array<{ _id: string | number }>
  defaultSelected: string[]
  asInfo: Record<string, { name?: string, country?: string }>
  defaultStart: Date
  defaultEnd: Date
}>()

const emit = defineEmits<{ close: [] }>()

const selected = ref<string[]>([])
const dateRange = ref<number[]>([])
const busy = ref(false)
const countdown = ref(0)
let timer: ReturnType<typeof setInterval> | null = null

const options = computed(() =>
  [...props.subscribedAsList].sort((a, b) => Number(a._id) - Number(b._id))
)

function disableToday(time: Date) {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  return time.getTime() > yesterday.getTime()
}

function onDateChange(range: number[]) {
  dateRange.value = range
}

function label(id: string | number) {
  const info = props.asInfo[String(id)]
  if (!info?.name && !info?.country) return ''
  return `${info.name || ''}(${info.country || ''})`
}

async function exportReport() {
  if (busy.value) {
    ElMessage('Export is already in progress, please wait...')
    return
  }
  if (dateRange.value.length !== 2) {
    ElMessage.warning('Please select a time period first')
    return
  }
  if (!selected.value.length) {
    ElMessage.warning('Please select at least one ASN')
    return
  }
  if (selected.value.length > 10) {
    ElMessage.warning('You can select up to 10 ASNs only')
    return
  }
  busy.value = true
  countdown.value = 10 + selected.value.length * 12
  timer = setInterval(() => {
    if (countdown.value > 0) countdown.value -= 1
  }, 1000)
  try {
    await exportWeekReport(dateRange.value[0], dateRange.value[1], selected.value)
    ElMessage.success('Weekly report exported successfully!')
  } catch (error) {
    console.error(error)
    ElMessage.error(errorText(error) || 'Export failed, please try again.')
  } finally {
    busy.value = false
    if (timer) clearInterval(timer)
    timer = null
  }
}

onMounted(() => {
  selected.value = props.defaultSelected.length
    ? [...props.defaultSelected]
    : options.value.map(item => String(item._id)).slice(0, 5)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <SubscribeModal title="Export Weekly Report" confirm-text="Export" :busy="busy" @close="emit('close')" @confirm="exportReport">
    <div class="sub-label">Select Time Period:</div>
    <TimeZone
      hidden-time-zone
      picker-type="daterange"
      :diff-days-limit="6"
      :default-date-time="[defaultStart, defaultEnd]"
      :disable-date-range-func="disableToday"
      over-tip="Time range cannot exceed 7 days. End date has been automatically adjusted."
      @change="onDateChange"
    />
    <div class="sub-label">
      Select ASN:
      <el-tooltip content="You can select multiple ASNs to generate weekly reports" placement="top">
        <el-icon class="label-tip"><QuestionFilled /></el-icon>
      </el-tooltip>
    </div>
    <el-select v-model="selected" multiple filterable collapse-tags class="asn-picker">
      <el-option
        v-for="asn in options"
        :key="String(asn._id)"
        :label="String(asn._id)"
        :value="String(asn._id)"
      >
        <span>{{ asn._id }}</span>
        <span class="asn-option-meta">{{ label(asn._id) }}</span>
      </el-option>
    </el-select>
    <div v-if="busy" class="export-loading">
      <div class="loading-bar"><div class="loading-progress" /></div>
      <div class="loading-text">Exporting weekly report... {{ countdown }}s remaining</div>
    </div>
  </SubscribeModal>
</template>
