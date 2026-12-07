<script setup lang="ts">
import { ArrowDown, Download, InfoFilled } from '@element-plus/icons-vue'
import {
  ALL,
  prefixStatusOptions,
  prefixTypeOptions,
  shiftTime,
  tone,
  type AnomalyColumn,
  type AnomalyRow
} from '~/utils/anomaly'
import countryNames from '~/utils/codeCountry.json'

const props = withDefaults(defineProps<{
  rows: AnomalyRow[]
  columns: AnomalyColumn[]
  loading?: boolean
  zone?: number
  search?: string
  searchOf?: (row: AnomalyRow, search: string) => boolean
  downloadable?: boolean
}>(), {
  loading: false,
  zone: 0,
  search: '',
  searchOf: undefined,
  downloadable: true
})

const page = ref(1)
const pageSize = 10
const picked = reactive<Record<string, string>>({ status: ALL, event_type: ALL })
const sortProp = ref('start_time')
const sortOrder = ref<'ascending' | 'descending' | null>('descending')

const shown = computed(() => {
  const key = props.search.trim()
  let list = props.rows.filter(row => !props.searchOf || props.searchOf(row, key))
  for (const column of props.columns) {
    if (!column.match) continue
    const value = picked[column.prop] || ALL
    if (value === ALL && column.prop !== 'event_type') continue
    list = list.filter(row => column.match?.(row, value, picked))
  }
  const column = props.columns.find(item => item.prop === sortProp.value)
  if (column?.compare && sortOrder.value) {
    const direction = sortOrder.value === 'ascending' ? 1 : -1
    list = [...list].sort((a, b) => column.compare!(a, b) * direction)
  }
  return list
})

const pageRows = computed(() => shown.value.slice((page.value - 1) * pageSize, page.value * pageSize))

watch(shown, (list) => {
  const last = Math.max(1, Math.ceil(list.length / pageSize))
  if (page.value > last) page.value = last
})

watch(() => props.search, () => {
  page.value = 1
})

watch(picked, () => {
  page.value = 1
})

function onFilter(next: Record<string, string[]>) {
  for (const [prop, values] of Object.entries(next)) picked[prop] = values?.[0] || ALL
  page.value = 1
}

function onSort(payload: { prop: string, order: 'ascending' | 'descending' | null }) {
  sortProp.value = payload.prop
  sortOrder.value = payload.order
}

function textOf(column: AnomalyColumn, row: AnomalyRow) {
  if (column.kind === 'time' && column.prop === 'end_time') {
    if (row.end_time === 'Unknown') return 'Unknown'
    if (row.end_time === '-') return '-'
  }
  if (column.kind === 'time') return shiftTime(row[column.prop], props.zone)
  if (column.text) return column.text(row)
  const value = row[column.prop]
  return value == null ? '' : String(value)
}

function filterText(column: AnomalyColumn) {
  const value = picked[column.prop] || ALL
  return column.filters?.find(item => item.value === value)?.text || value
}

function dualTip() {
  const parts = picked.event_type.split(' ')
  return `${picked.status} & ${parts[parts.length - 1] || picked.event_type}`
}

function countryName(code: unknown) {
  const key = String(code ?? '')
  return (countryNames as Record<string, string>)[key] || key
}

function linkList(value: unknown) {
  if (Array.isArray(value)) return value.flat(2).map(item => String(item))
  if (value == null || value === '') return []
  return [String(value)]
}

function openAsn(asn: unknown) {
  const id = String(asn ?? '').trim()
  if (!id) return
  window.open(`/dashBoard?asn=${encodeURIComponent(id)}`, '_blank', 'noopener')
}

function openDetail(column: AnomalyColumn, row: AnomalyRow) {
  const href = column.detail?.(row)
  if (href) window.open(href, '_blank', 'noopener')
}

function prefixList(column: AnomalyColumn, row: AnomalyRow) {
  return column.prefixes?.(row) || []
}

function download() {
  if (!shown.value.length) return
  const rows = shown.value.map(row => ({ ...row }))
  const first = rows[0]
  if (!first) return
  const head = ['Index', ...Object.keys(first)]
  const csv = [head.join(',')]
  rows.forEach((row, index) => {
    const cells = [String(index)]
    for (const key of Object.keys(row)) {
      const value = Array.isArray(row[key]) ? row[key].flat(2).join(';') : row[key]
      cells.push(String(value ?? ''))
    }
    csv.push(cells.join(','))
  })
  const link = document.createElement('a')
  const name = Object.entries({ ...picked, searchContent: props.search })
    .filter(([, value]) => value && value !== ALL)
    .map(([key, value]) => `${key}(${value})`)
    .join('-')
  link.href = `data:text/csv;charset=utf-8,\ufeff${encodeURIComponent(csv.join('\n'))}`
  link.download = `${name || 'anomaly'}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
</script>

<template>
  <div v-loading="loading" class="anomaly-table">
    <el-table
      :data="pageRows"
      border
      stripe
      :fit="false"
      empty-text="No Data"
      :default-sort="{ prop: 'start_time', order: 'descending' }"
      @filter-change="onFilter"
      @sort-change="onSort"
    >
      <el-table-column width="60" align="center">
        <template #header>
          <el-button v-if="downloadable" class="download-btn" circle :icon="Download" @click.stop="download" />
        </template>
        <template #default="{ $index }">{{ (page - 1) * pageSize + $index + 1 }}</template>
      </el-table-column>
      <el-table-column
        v-for="column in columns"
        :key="column.prop"
        :prop="column.prop"
        :column-key="column.prop"
        :label="column.label"
        :width="column.width"
        :min-width="column.minWidth"
        :sortable="column.sortable ? 'custom' : false"
        :fixed="column.fixed"
        :filters="column.filters"
        :filter-multiple="false"
        align="center"
      >
        <template #header>
          <el-popover v-if="column.dual" placement="bottom" trigger="click" :width="280" popper-class="dual-filter-pop">
            <template #reference>
              <span class="dual-trigger">
                <el-tooltip :content="dualTip()" placement="top">
                  <span>
                    {{ column.label }}
                    <el-icon class="filter-arrow"><ArrowDown /></el-icon>
                  </span>
                </el-tooltip>
              </span>
            </template>
            <div class="dual-filter">
              <div class="dual-side">
                <div class="dual-title">Status</div>
                <el-radio-group v-model="picked.status">
                  <el-radio v-for="item in prefixStatusOptions" :key="item.value" :label="item.value">{{ item.label }}</el-radio>
                </el-radio-group>
              </div>
              <div class="dual-line" />
              <div class="dual-side">
                <div class="dual-title">Event type</div>
                <el-radio-group v-model="picked.event_type">
                  <el-radio v-for="item in prefixTypeOptions" :key="item.value" :label="item.value">{{ item.label }}</el-radio>
                </el-radio-group>
              </div>
            </div>
          </el-popover>
          <el-tooltip v-else-if="column.filters" :content="filterText(column)" placement="top">
            <span>{{ column.label }}</span>
          </el-tooltip>
          <span v-else>{{ column.label }}</span>
        </template>
        <template #default="{ row }">
          <el-tooltip
            v-if="column.kind === 'badge' && column.reason?.(row)"
            :content="column.reason(row)"
            placement="top"
          >
            <span class="tone-badge" :class="column.badgeFit || 'full'" :style="{ '--sp-color': tone[column.badgeKey?.(row) || ''] || '#656565' }">
              {{ column.badgeText?.(row) }}
              <el-icon><InfoFilled /></el-icon>
            </span>
          </el-tooltip>
          <span
            v-else-if="column.kind === 'badge'"
            class="tone-badge"
            :class="column.badgeFit || 'full'"
            :style="{ '--sp-color': tone[column.badgeKey?.(row) || ''] || '#656565' }"
          >{{ column.badgeText?.(row) }}</span>
          <el-popover v-else-if="column.kind === 'prefixes'" placement="top" trigger="click">
            <template #reference>
              <el-button size="small">{{ prefixList(column, row).length }}</el-button>
            </template>
            <div class="prefix-pop">
              <div v-for="(prefix, index) in prefixList(column, row).slice(0, 100)" :key="index">
                <el-tag type="info">{{ prefix }}</el-tag>
              </div>
            </div>
          </el-popover>
          <!-- 事件描述沿用接口返回的 HTML，和旧表格 HtmlColumn 一致。 -->
          <!-- eslint-disable-next-line vue/no-v-html -->
          <span v-else-if="column.kind === 'html'" v-html="column.html?.(row) || ''" />
          <el-button v-else-if="column.kind === 'detail'" link class="detail-btn" @click="openDetail(column, row)">{{ column.linkText || 'Detail' }}</el-button>
          <span v-else-if="column.kind === 'asn'" class="asn-cell">
            <button type="button" class="asn-link" @click="openAsn(row.leak_asn)">AS{{ row.leak_asn }}</button>
            <template v-if="row.leak_asn_country">
              (<el-tooltip :content="countryName(row.leak_asn_country)" placement="top">
                <span class="asn-country">{{ row.leak_asn_country }}</span>
              </el-tooltip>)
            </template>
          </span>
          <span v-else-if="column.kind === 'links'" class="link-list">
            <template v-for="(asn, index) in linkList(row.suspicious_links)" :key="`${asn}-${index}`">
              <button type="button" class="asn-link" @click="openAsn(asn)">{{ asn }}</button>
              <span v-if="index < linkList(row.suspicious_links).length - 1">, </span>
            </template>
          </span>
          <span v-else>{{ textOf(column, row) }}</span>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      v-model:current-page="page"
      class="anomaly-pagination"
      background
      layout="total, prev, pager, next"
      :total="shown.length"
      :page-size="pageSize"
    />
  </div>
</template>

<style scoped>
.anomaly-table :deep(.el-table .cell) {
  padding-left: 12px;
  padding-right: 12px;
}

.anomaly-pagination {
  width: 100%;
  justify-content: center;
  margin-top: 20px;
}

.download-btn {
  width: 28px;
  height: 28px;
  --el-button-bg-color: #af86d8;
  --el-button-border-color: #af86d8;
  --el-button-text-color: #fff;
  --el-button-hover-bg-color: #9c73c5;
  --el-button-hover-border-color: #9c73c5;
  --el-button-hover-text-color: #fff;
}

.tone-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  box-sizing: border-box;
  padding: 5px;
  border: 1px solid var(--sp-color);
  border-radius: 4px;
  color: var(--sp-color);
  font-weight: 700;
  background: hsl(from var(--sp-color) h s 95%);
}

.tone-badge.full {
  width: 100%;
  min-width: 80px;
}

.tone-badge.part {
  width: 80%;
  min-width: 80px;
}

.dual-trigger,
.dual-trigger :deep(.el-tooltip__trigger) {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}

.filter-arrow {
  color: #909399;
  font-size: 12px;
}

.dual-filter {
  display: flex;
  padding: 10px 0;
}

.dual-side {
  flex: 1;
  padding: 0 10px;
  text-align: left;
}

.dual-line {
  width: 1px;
  background: #dcdfe6;
}

.dual-title {
  margin-bottom: 8px;
  font-weight: 700;
}

.dual-filter :deep(.el-radio-group) {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}

.prefix-pop {
  max-height: 200px;
  overflow-y: auto;
  text-align: left;
}

.prefix-pop > div + div {
  margin-top: 6px;
}

.detail-btn {
  padding: 0 0 2px;
}

.asn-link {
  padding: 0;
  border: 0;
  background: transparent;
  color: #409eff;
  font: inherit;
  cursor: pointer;
}

.asn-link:hover,
.asn-country:hover {
  text-decoration: underline;
}

.asn-country {
  color: #409eff;
  cursor: help;
}
</style>
