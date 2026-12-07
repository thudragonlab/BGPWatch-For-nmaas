<script setup lang="ts">
import { getPrefixList, getRoaValidate, getWhoisValidate } from '~/api/asinfo'
import { addCommas, countTrio, prefixBundle, roaBarOption, type ChartViewport, type CountTrio } from '~/utils/asinfo'

const props = defineProps<{
  inputAsn?: string
  title: string
  version: 'v4' | 'v6' | 'all'
}>()

const roa = ref<CountTrio>({ Match: 0, 'No-Match': 0, 'Not-Found': 0 })
const whois = ref<CountTrio>({ Match: 0, 'No-Match': 0, 'Not-Found': 0 })
const empty = computed(() => Object.values(roa.value).concat(Object.values(whois.value)).every(value => !value))
const viewport = inject<Ref<ChartViewport>>('asInfoViewport', ref({ height: 1080, width: 1920 }))
const option = computed(() => roaBarOption(roa.value, whois.value, viewport.value))
const updated = computed(() => {
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
  return `${yesterday.getFullYear()}-${yesterday.getMonth() + 1}-${yesterday.getDate()}`
})

async function load(asn: string) {
  try {
    const prefixes = prefixBundle(await getPrefixList(asn)).prefixList
    const roaBody = record(await getRoaValidate(asn, prefixes))
    const whoisBody = record(await getWhoisValidate(asn, prefixes))
    const roaPair = { v4: countTrio(roaBody.v4), v6: countTrio(roaBody.v6) }
    const whoisPair = { v4: countTrio(whoisBody.v4), v6: countTrio(whoisBody.v6) }
    roa.value = props.version === 'v6' ? roaPair.v6 : props.version === 'all' ? sum(roaPair.v4, roaPair.v6) : roaPair.v4
    whois.value = props.version === 'v6' ? whoisPair.v6 : props.version === 'all' ? sum(whoisPair.v4, whoisPair.v6) : whoisPair.v4
  } catch (error) {
    console.error(error)
  }
}

function sum(left: CountTrio, right: CountTrio): CountTrio {
  return {
    Match: left.Match + right.Match,
    'No-Match': left['No-Match'] + right['No-Match'],
    'Not-Found': left['Not-Found'] + right['Not-Found']
  }
}

function record(value: unknown) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

watch(() => props.inputAsn, (asn) => {
  if (asn) load(asn)
})

onMounted(() => {
  if (props.inputAsn) load(props.inputAsn)
})
</script>

<template>
  <div v-if="empty" class="as-info-empty-block">
    <div class="as-info-block-title">{{ title }}</div>
    <div class="as-info-empty-text">No data</div>
  </div>
  <div v-else class="as-info-split is-roa">
    <div class="as-info-split-copy">
      <div class="as-info-block-title">{{ title }}</div>
      <div class="as-info-mini-table">
        <div class="as-info-mini-head is-three"><span>Situation</span><span>ROA Count</span><span>Whois Count</span></div>
        <div class="as-info-mini-row is-three is-green"><span>Match</span><span>{{ addCommas(roa.Match) }}</span><span>{{ addCommas(whois.Match) }}</span></div>
        <div class="as-info-mini-row is-three is-red"><span>No match</span><span>{{ addCommas(roa['No-Match']) }}</span><span>{{ addCommas(whois['No-Match']) }}</span></div>
        <div class="as-info-mini-row is-three is-amber"><span>Not-found</span><span>{{ addCommas(roa['Not-Found']) }}</span><span>{{ addCommas(whois['Not-Found']) }}</span></div>
      </div>
      <div class="as-info-updated">update time: {{ updated }}</div>
    </div>
    <div class="as-info-split-chart">
      <VChart :option="option" autoresize />
    </div>
  </div>
</template>
