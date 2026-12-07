<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { prefixMatches, rowsOfThree, type DiffBundle, type PrefixOption } from '~/utils/asinfo'
import PrefixMark from '~/components/subscribe/asinfo/PrefixMark.vue'

const props = defineProps<{
  inputAsn?: string
  bundle: DiffBundle
  selector: string[][]
}>()

const emit = defineEmits<{
  'update:selector': [value: string[][]]
}>()

const search = ref('')
const page = ref(1)
const filtered = computed(() => {
  const source = props.selector.length ? picked() : props.bundle.prefixList
  return source.filter(prefix => prefix && prefixMatches(prefix, search.value.trim()))
})
const pageRows = computed(() => rowsOfThree(filtered.value.slice((page.value - 1) * 30, page.value * 30)).map(row => row.map(parseSigned)))

function picked() {
  const output: string[] = []
  for (const item of props.selector) {
    const [version = '', prefix = ''] = item
    if (version === 'v4') output.push(...(props.bundle.ipv4[prefix] || []))
    else if (version === 'v6') output.push(...(props.bundle.ipv6[prefix] || []))
    else if (version === 'diff') output.push(...(props.bundle.diff[prefix as 'v4' | 'v6'] || []))
  }
  return output
}

function parseSigned(prefix: string) {
  if (prefix.startsWith('+') || prefix.startsWith('-')) return { sign: prefix[0], value: prefix.slice(1) }
  return { sign: '', value: prefix }
}

watch(() => [props.selector, search.value], () => {
  page.value = 1
})
</script>

<template>
  <div class="as-info-table">
    <el-table :data="pageRows" stripe border class="as-info-prefix-table">
      <el-table-column>
        <template #header>
          <el-cascader
            class="as-info-cascader"
            :model-value="selector"
            :options="bundle.options as PrefixOption[]"
            :props="{ multiple: true }"
            filterable
            clearable
            collapse-tags
            separator=" "
            placeholder="Select prefix"
            @change="emit('update:selector', ($event || []) as string[][])"
          />
        </template>
        <template #default="{ row }">
          <PrefixMark :prefix="row[0]?.value" :sign="row[0]?.sign" :asn="inputAsn" />
        </template>
      </el-table-column>
      <el-table-column label="Prefix">
        <template #header>
          <span class="as-info-prefix-title">Prefix</span>
        </template>
        <template #default="{ row }">
          <PrefixMark :prefix="row[1]?.value" :sign="row[1]?.sign" :asn="inputAsn" />
        </template>
      </el-table-column>
      <el-table-column>
        <template #header>
          <el-input v-model="search" class="as-info-search" placeholder="Search prefix">
            <template #suffix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </template>
        <template #default="{ row }">
          <PrefixMark :prefix="row[2]?.value" :sign="row[2]?.sign" :asn="inputAsn" />
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      v-model:current-page="page"
      class="as-info-pager"
      background
      layout="prev, pager, next, ->, total"
      :page-size="30"
      :total="filtered.length"
    />
  </div>
</template>
