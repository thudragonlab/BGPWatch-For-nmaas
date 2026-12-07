<script setup lang="ts">
import { getAsInfoByList } from '~/api/subscribe'
import { countryName } from '~/utils/asinfo'

const props = defineProps<{
  inputAsn?: string
  wide?: boolean
}>()

const info = reactive({
  asn: '',
  name: 'Unknown',
  country: 'Unknown',
  org: 'Unknown'
})

async function load(asn: string) {
  info.asn = asn
  info.name = 'Unknown'
  info.country = 'Unknown'
  info.org = 'Unknown'
  try {
    const body = await getAsInfoByList([Number(asn)])
    const record = lookupAs(body, asn)
    info.name = record.name || 'Unknown'
    info.org = record.org || 'Unknown'
    info.country = record.country ? countryName(record.country) : 'Unknown'
  } catch (error) {
    console.error(error)
  }
}

function lookupAs(body: unknown, asn: string) {
  if (Array.isArray(body)) {
    const found = body.find((item) => {
      const record = item && typeof item === 'object' ? item as { _id?: unknown, asn?: unknown } : {}
      return String(record._id ?? record.asn ?? '') === asn
    })
    return found && typeof found === 'object' ? found as { name?: string, org?: string, country?: string } : {}
  }
  if (body && typeof body === 'object') {
    const record = (body as Record<string, { name?: string, org?: string, country?: string }>)[asn]
    return record || {}
  }
  return {}
}

watch(() => props.inputAsn, (asn) => {
  if (asn) load(asn)
})

onMounted(() => {
  if (props.inputAsn) load(props.inputAsn)
})
</script>

<template>
  <div class="as-info-card" :class="{ 'is-wide': wide }">
    <div class="as-info-field">
      <div class="as-info-label">AS NUM</div>
      <div class="as-info-value" :title="info.asn">{{ info.asn }}</div>
    </div>
    <div class="as-info-field">
      <div class="as-info-label">AS Name</div>
      <div class="as-info-value" :title="info.name">{{ info.name }}</div>
    </div>
    <div class="as-info-field">
      <div class="as-info-label">Economy/Region</div>
      <div class="as-info-value" :title="info.country">{{ info.country }}</div>
    </div>
    <div class="as-info-field">
      <div class="as-info-label">AS Organization</div>
      <div class="as-info-value" :title="info.org">{{ info.org }}</div>
    </div>
  </div>
</template>
