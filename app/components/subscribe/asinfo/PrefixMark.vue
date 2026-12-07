<script setup lang="ts">
import { WarningFilled } from '@element-plus/icons-vue'
import { getRoaValidity, getWhoisRouteState } from '~/api/asinfo'

const props = defineProps<{
  prefix?: string
  asn?: string
  suspicious?: boolean
  sign?: string
}>()

const roaState = ref('')
const whoisState = ref('')
const roaReady = ref(false)
const whoisReady = ref(false)

const showSuspect = computed(() => roaReady.value && whoisReady.value && props.suspicious && !(roaState.value === 'valid' && whoisState.value === 'match'))
const roaColor = computed(() => colorOf(roaState.value, { valid: '#67C23A', invalid: '#F56C6C', 'not-found': '#E6A23C' }))
const whoisColor = computed(() => colorOf(whoisState.value, { match: '#67C23A', 'not-match': '#F56C6C', 'not-found': '#E6A23C' }))
const textColor = computed(() => props.sign === '+' ? '#ff4d4f' : props.sign === '-' ? '#52c41a' : '')

function colorOf(state: string, map: Record<string, string>) {
  return map[state] || 'transparent'
}

async function load() {
  const prefix = props.prefix
  const asn = props.asn
  roaState.value = ''
  whoisState.value = ''
  roaReady.value = !prefix
  whoisReady.value = !prefix
  if (!prefix || !asn) return
  await Promise.all([readRoa(asn, prefix), readWhois(asn, prefix)])
}

async function readRoa(asn: string, prefix: string) {
  const key = `${asn}-${prefix}-ROA`
  try {
    let state = sessionStorage.getItem(key)
    if (!state) {
      const body = await getRoaValidity(asn, prefix)
      state = nestedState(body)
      if (state) sessionStorage.setItem(key, state)
    }
    if (props.prefix === prefix) roaState.value = state || ''
  } catch (error) {
    console.error(error)
  } finally {
    if (props.prefix === prefix) roaReady.value = true
  }
}

async function readWhois(asn: string, prefix: string) {
  const key = `${asn}-${prefix}-whois`
  try {
    let state = sessionStorage.getItem(key)
    if (!state) {
      const body = await getWhoisRouteState(asn, prefix)
      state = String((body && typeof body === 'object' ? (body as { state?: unknown }).state : '') || '')
      if (state) sessionStorage.setItem(key, state)
    }
    if (props.prefix === prefix) whoisState.value = state || ''
  } catch (error) {
    console.error(error)
  } finally {
    if (props.prefix === prefix) whoisReady.value = true
  }
}

function nestedState(body: unknown) {
  const route = body && typeof body === 'object' ? (body as { validated_route?: { validity?: { state?: unknown } } }).validated_route : undefined
  return String(route?.validity?.state || '')
}

function openRoa() {
  if (!props.prefix) return
  window.open(`https://rpki-validator.ripe.net/ui/?prefix=${props.prefix}&asns=${props.asn || ''}`, '_blank')
}

function openWhois() {
  if (!props.prefix) return
  window.open(`https://search.arin.net/rdap/?query=${props.prefix}`, '_blank')
}

function openPath() {
  if (!props.prefix) return
  navigateTo({ path: '/reverse-routing-path-map', query: { prefix: props.prefix } })
}

watch(() => [props.prefix, props.asn], () => {
  load()
})

onMounted(load)
</script>

<template>
  <div v-if="prefix" class="as-info-prefix-mark">
    <el-tooltip v-if="showSuspect" content="Suspicious prefix" placement="top">
      <el-icon class="as-info-suspect"><WarningFilled /></el-icon>
    </el-tooltip>
    <button type="button" class="as-info-prefix-link" :style="{ color: textColor }" @click="openPath">{{ sign }}{{ prefix }}</button>
    <el-tooltip :content="`ROA: ${roaState}`" placement="top">
      <button type="button" class="as-info-flag" data-page="ROA page" :style="{ '--flag': roaColor }" @click="openRoa" />
    </el-tooltip>
    <el-tooltip :content="`Whois: ${whoisState}`" placement="top">
      <button type="button" class="as-info-flag" data-page="Whois page" :style="{ '--flag': whoisColor }" @click="openWhois" />
    </el-tooltip>
  </div>
</template>
