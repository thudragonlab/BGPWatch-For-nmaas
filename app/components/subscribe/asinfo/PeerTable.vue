<script setup lang="ts">
import { countryName, type AsNameInfo, type PeerRow } from '~/utils/asinfo'

const props = defineProps<{
  rows: PeerRow[]
  names: Record<string, AsNameInfo>
}>()

const showProvider = ref(true)
const showPeer = ref(true)
const showCustomer = ref(true)
const showUnknown = ref(true)
const search = ref('')
const page = ref(1)

const filtered = computed(() => props.rows.filter((row) => {
  const type = row.PeerType
  const visible = (showPeer.value && type === 'peer')
    || (showProvider.value && type === 'provider')
    || (showCustomer.value && type === 'customer')
    || (showUnknown.value && type === 'Unknown')
  if (!visible) return false
  const key = search.value.trim().toLowerCase()
  if (!key) return true
  const info = props.names[row.asn]
  const country = info ? countryName(info.country).toLowerCase() : ''
  return row.asn.toLowerCase().includes(key)
    || (info?.org || '').toLowerCase().includes(key)
    || country.includes(key)
}))

const pageRows = computed(() => filtered.value.slice((page.value - 1) * 10, page.value * 10))

function org(row: PeerRow) {
  return props.names[row.asn]?.org || 'Unknown'
}

function country(row: PeerRow) {
  const info = props.names[row.asn]
  return info ? countryName(info.country) || 'Unknown' : 'Unknown'
}

function cone(row: PeerRow) {
  return props.names[row.asn]?.cone || 1
}

function tone(row: PeerRow) {
  if (row.change === 'add') return '#F56C6C'
  if (row.change === 'remove') return '#67C23A'
  return ''
}

watch([showProvider, showPeer, showCustomer, showUnknown, search], () => {
  page.value = 1
})
</script>

<template>
  <div class="as-info-table">
    <div class="as-info-peer-bar">
      <div>
        <el-checkbox v-model="showProvider">Provider</el-checkbox>
        <el-checkbox v-model="showPeer">Peer</el-checkbox>
        <el-checkbox v-model="showCustomer">Customer</el-checkbox>
        <el-checkbox v-model="showUnknown">Unknown</el-checkbox>
      </div>
      <el-input v-model="search" class="as-info-search" clearable placeholder="Search for ASN, Organization name or economy" />
    </div>
    <el-table :data="pageRows">
      <el-table-column label="AS neighbors" width="150" sortable :sort-method="(a: PeerRow, b: PeerRow) => Number(a.asn) - Number(b.asn)">
        <template #default="{ row }">
          <span :style="{ color: tone(row), fontWeight: tone(row) ? '700' : '400' }">{{ row.asn }}</span>
        </template>
      </el-table-column>
      <el-table-column label="Organization">
        <template #default="{ row }">{{ org(row) }}</template>
      </el-table-column>
      <el-table-column label="Economy/Region">
        <template #default="{ row }">{{ country(row) }}</template>
      </el-table-column>
      <el-table-column label="AS customer cone" width="170">
        <template #default="{ row }">{{ cone(row) }}</template>
      </el-table-column>
      <el-table-column prop="PeerType" label="Relationship" />
      <el-table-column prop="export" label="Export" />
      <el-table-column prop="import" label="Import" />
    </el-table>
    <el-pagination
      v-model:current-page="page"
      class="as-info-pager"
      background
      layout="prev, pager, next, ->, total"
      :page-size="10"
      :total="filtered.length"
    />
  </div>
</template>
