<script setup lang="ts">
import { ElMessageBox } from 'element-plus'
import type { EChartsOption } from 'echarts'
import {
  getAs2prefixPath,
  removeAs2prefixPath,
  searchAs2PrefixPathInfo,
  type PathInfo
} from '~/api/subscribe'

const NODE_GAP = 100

const emit = defineEmits<{
  asnChange: [prefixes: string[]]
}>()

const catalog = ref<Record<string, Record<string, PathInfo[]>>>({})
const selectedAsn = ref('')
const selectedPrefix = ref('')
const loading = ref(false)

const asns = computed(() => Object.keys(catalog.value))
const prefixes = computed(() => {
  const group = catalog.value[selectedAsn.value]
  return group ? Object.keys(group) : []
})
const items = computed(() => catalog.value[selectedAsn.value]?.[selectedPrefix.value] ?? [])

function publish(list?: string[]) {
  const next = list ?? Object.keys(catalog.value[selectedAsn.value] || {})
  emit('asnChange', next)
}

async function loadCatalog() {
  const result = await searchAs2PrefixPathInfo()
  const next: Record<string, Record<string, PathInfo[]>> = {}
  if (result && typeof result === 'object' && !Array.isArray(result)) {
    for (const [asn, prefixes] of Object.entries(result)) {
      if (!prefixes || typeof prefixes !== 'object' || Array.isArray(prefixes)) continue
      next[asn] = {}
      for (const prefix of Object.keys(prefixes)) next[asn][prefix] = []
    }
  }
  catalog.value = next
  const first = Object.keys(next)[0] || ''
  selectedAsn.value = first
  selectedPrefix.value = first ? Object.keys(next[first])[0] || '' : ''
  if (first) {
    publish()
    await loadPath()
  } else {
    emit('asnChange', [])
  }
}

async function loadPath() {
  const asn = selectedAsn.value
  const prefix = selectedPrefix.value
  const current = catalog.value[asn]?.[prefix]
  if (!asn || !prefix || !current || current.length) return
  loading.value = true
  try {
    const pathList = await getAs2prefixPath(prefix, asn)
    const rows = pathList && typeof pathList === 'object'
      ? Object.entries(pathList).map(([date, item]) => ({ ...item, date }))
      : []
    if (catalog.value[asn]) catalog.value[asn][prefix] = rows
  } finally {
    loading.value = false
  }
}

function chooseAsn(asn: string) {
  selectedAsn.value = asn
  selectedPrefix.value = Object.keys(catalog.value[asn] || {})[0] || ''
  publish()
  loadPath()
}

function choosePrefix(prefix: string) {
  selectedPrefix.value = prefix
  loadPath()
}

function onAsnTab(name: string | number) {
  chooseAsn(String(name))
}

function onPrefixTab(name: string | number) {
  choosePrefix(String(name))
}

function dropPrefixes(prefixes: string[]) {
  const asn = selectedAsn.value
  const group = catalog.value[asn]
  if (!group) return
  const nextGroup = Object.fromEntries(
    Object.entries(group).filter(([name]) => !prefixes.includes(name))
  )
  if (Object.keys(nextGroup).length) {
    catalog.value = { ...catalog.value, [asn]: nextGroup }
  } else {
    catalog.value = Object.fromEntries(
      Object.entries(catalog.value).filter(([name]) => name !== asn)
    )
    selectedAsn.value = Object.keys(catalog.value)[0] || ''
  }
  selectedPrefix.value = selectedAsn.value
    ? Object.keys(catalog.value[selectedAsn.value] || {})[0] || ''
    : ''
}

async function removePrefix(prefix: string | number) {
  const name = String(prefix)
  try {
    await ElMessageBox.confirm(`remove prefix ${name}`, 'tips', {
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    })
  } catch {
    return
  }
  await removeAs2prefixPath([name], selectedAsn.value)
  dropPrefixes([name])
  publish()
  if (selectedPrefix.value) await loadPath()
}

async function unSubscribePrefix(prefixList: string[]) {
  const result = await removeAs2prefixPath(prefixList, selectedAsn.value)
  dropPrefixes(prefixList)
  publish()
  if (selectedPrefix.value) await loadPath()
  return result
}

function pathOption(item: PathInfo, prefix: string): EChartsOption {
  const path = item.path ?? []
  const shifted = item.shift_as ?? []
  const data: Array<Record<string, unknown>> = path.map((node, index) => ({
    name: node,
    x: index * NODE_GAP,
    y: 0,
    itemStyle: {
      color: shifted.some(as => as === node || String(as) === String(node)) ? 'red' : '#5470c6'
    }
  }))
  data.push({
    name: prefix,
    x: path.length * NODE_GAP,
    y: 0
  })
  const links = path.map((node, index) => ({
    source: node,
    target: index === path.length - 1 ? prefix : path[index + 1]
  }))
  return {
    title: {
      left: 'center',
      text: 'AS path',
      textStyle: { color: '#000', fontSize: 14 }
    },
    series: [{
      type: 'graph',
      layout: 'none',
      symbolSize: 20,
      roam: false,
      zoom: 0.8,
      label: {
        show: true,
        color: '#000',
        position: 'bottom',
        fontWeight: 700,
        fontSize: 14,
        formatter: (param) => {
          const row = Array.isArray(param) ? param[0] : param
          const name = row && typeof row === 'object' && 'data' in row
            ? (row.data as { name?: string } | undefined)?.name
            : ''
          return String(name ?? '').split('|')[0]
        }
      },
      edgeSymbol: ['none', 'arrow'],
      edgeSymbolSize: 20,
      lineStyle: {
        color: '#aaa',
        width: 1,
        opacity: 0.5
      },
      data,
      links
    }]
  }
}

onMounted(() => {
  loadCatalog().catch(error => console.error(error))
})

defineExpose({ unSubscribePrefix })
</script>

<template>
  <div class="as-path-change">
    <div v-if="!asns.length" class="path-empty">No subscribed AS Path Change</div>
    <el-tabs
      v-else
      v-model="selectedAsn"
      tab-position="left"
      class="path-tabs"
      @tab-change="onAsnTab"
    >
      <el-tab-pane v-for="asn in asns" :key="asn" :label="asn" :name="asn">
        <el-tabs
          v-if="asn === selectedAsn"
          v-model="selectedPrefix"
          type="card"
          class="prefix-tabs"
          closable
          @tab-change="onPrefixTab"
          @tab-remove="removePrefix"
        >
          <el-tab-pane v-for="prefix in prefixes" :key="prefix" :label="prefix" :name="prefix">
            <el-empty v-if="loading" description="Loading" />
            <div v-for="(item, index) in items" v-else :key="index" class="path-card">
              <div class="path-meta">
                <div class="path-date">
                  <div>Date:{{ item.date }}</div>
                  <div>Prefix:{{ item.prefix }}</div>
                </div>
                <div>
                  <el-tag
                    v-for="(diff, diffIndex) in item.diff || []"
                    :key="diffIndex"
                    class="diff-tag"
                    :type="String(diff).includes('-') ? 'danger' : 'success'"
                  >{{ String(diff).split('|')[0] }}</el-tag>
                </div>
              </div>
              <VChart
                v-if="item.status"
                class="path-graph"
                :option="pathOption(item, selectedPrefix)"
                autoresize
              />
              <div v-else class="path-msg">{{ item.msg }}</div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
