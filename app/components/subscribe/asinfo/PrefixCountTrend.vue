<script setup lang="ts">
import { getDiffPrefixList, getPrefixList, getRouteHistoryStats } from '~/api/asinfo'
import {
  diffItems,
  firstRecord,
  historySeries,
  prefixBundle,
  trendModel,
  type TrendModel
} from '~/utils/asinfo'
import CountTrend from '~/components/subscribe/asinfo/CountTrend.vue'

const props = defineProps<{
  inputAsn?: string
  title: string
  version: 'v4' | 'v6'
}>()

const customEventHandler = inject<(param: { eventName: string, eventParam?: unknown }) => void>('customEventHandler', () => {})
const model = ref<TrendModel>(trendModel(null, '#722ED1'))
const changes = ref({ add: 0, remove: 0 })
const grid = {
  width: '90%',
  top: 35,
  bottom: 0,
  left: '5%',
  right: '5%',
  containLabel: true
}

async function load(asn: string) {
  try {
    const row = firstRecord(await getRouteHistoryStats(asn))
    const field = props.version === 'v4' ? 'origin_ipv4_prefix_count' : 'origin_ipv6_prefix_count'
    const diffs = diffItems(await getDiffPrefixList(asn))
    changes.value = {
      add: diffs.filter(item => item.prefixType === props.version && item.changeType === '+').length,
      remove: diffs.filter(item => item.prefixType === props.version && item.changeType === '-').length
    }
    const bundle = prefixBundle(await getPrefixList(asn))
    const prefixList = [...bundle.prefixList]
    for (const item of diffs) prefixList.push(`${item.changeType}${item.prefix}`)
    customEventHandler({
      eventName: 'loadDiffPrefixData',
      eventParam: {
        ipv4: bundle.ipv4,
        ipv6: bundle.ipv6,
        diff: {
          v4: diffs.filter(item => item.prefixType === 'v4').map(item => `${item.changeType}${item.prefix}`),
          v6: diffs.filter(item => item.prefixType === 'v6').map(item => `${item.changeType}${item.prefix}`)
        },
        prefixList,
        options: [
          ...bundle.options,
          {
            value: 'diff',
            label: 'Diff',
            children: [
              { label: 'IPv4', value: 'v4' },
              { label: 'IPv6', value: 'v6' }
            ]
          }
        ]
      }
    })
    model.value = trendModel(historySeries(row[field]), '#722ED1')
  } catch (error) {
    console.error(error)
  }
}

function openDiff() {
  customEventHandler({
    eventName: 'toDiffTable',
    eventParam: { selector: [['diff', props.version]] }
  })
}

watch(() => props.inputAsn, (asn) => {
  if (asn) load(asn)
})

onMounted(() => {
  if (props.inputAsn) load(props.inputAsn)
})
</script>

<template>
  <CountTrend :title="title" :model="model" :grid="grid" :changes="changes" @changes="openDiff" />
</template>
