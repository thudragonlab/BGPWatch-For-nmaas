<script setup lang="ts">
import { addCommas, lineOption, type TrendModel } from '~/utils/asinfo'

const props = withDefaults(defineProps<{
  title: string
  model: TrendModel
  grid?: Record<string, unknown>
  bogon?: boolean
  details?: boolean
  changes?: { add: number, remove: number } | null
}>(), {
  grid: () => ({
    width: '90%',
    top: 20,
    bottom: 0,
    left: '5%',
    right: '5%',
    containLabel: true
  }),
  bogon: false,
  details: false,
  changes: null
})

const emit = defineEmits<{
  details: []
  changes: []
}>()

const option = computed(() => lineOption(props.model, props.grid, props.bogon))
const length = computed(() => Math.max(addCommas(props.model.last).length, 5))
</script>

<template>
  <div class="as-info-trend">
    <div class="as-info-trend-copy">
      <div class="as-info-block-title">{{ title }}</div>
      <div class="as-info-trend-value" :style="{ '--font-length': length }">{{ addCommas(model.last) }}</div>
      <div v-if="details && !model.empty" class="as-info-detail-wrap">
        <button type="button" class="as-info-detail" @click="emit('details')">Details</button>
      </div>
      <div v-else-if="changes && !model.empty" class="as-info-change">
        <div class="as-info-change-label">Latest change:</div>
        <button type="button" class="as-info-detail as-info-change-btn" @click="emit('changes')">
          <span class="is-add">+{{ changes.add }}</span>
          <span class="is-remove">-{{ changes.remove }}</span>
        </button>
      </div>
    </div>
    <div class="as-info-trend-chart">
      <VChart :option="option" autoresize />
    </div>
  </div>
</template>
