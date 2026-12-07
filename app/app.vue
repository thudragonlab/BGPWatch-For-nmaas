<script setup lang="ts">
import { installSessionSync } from '~/composables/useSession'
import { useReload } from '~/composables/useReload'

const SIDEBAR_KEY = 'bgpwatch-sidebar-collapsed'
const BARE_PATHS = new Set(['/verifyAccount', '/updatePassword'])

const route = useRoute()
const collapsed = ref(true)
const layoutReady = ref(false)
const { pageKey } = useReload()

const bare = computed(() => {
  const path = route.path.replace(/\/+$/, '') || '/'
  return BARE_PATHS.has(path)
})

watch(collapsed, (value) => {
  if (!import.meta.client) return
  document.documentElement.style.setProperty('--menu-width', value ? '55px' : '250px')
}, { immediate: true })

onMounted(() => {
  collapsed.value = localStorage.getItem(SIDEBAR_KEY) !== '0'
  layoutReady.value = true
  installSessionSync()
})

function toggleCollapse() {
  collapsed.value = !collapsed.value
  localStorage.setItem(SIDEBAR_KEY, collapsed.value ? '1' : '0')
}
</script>

<template>
  <div class="app-frame" :class="{ 'is-bare': bare, 'is-menu-collapsed': collapsed }">
    <AppSidebar
      v-if="!bare"
      :collapsed="collapsed"
      :layout-ready="layoutReady"
      @toggle-collapse="toggleCollapse"
    />

    <div class="app-main">
      <div class="app-shell" :class="{ 'is-bare': bare }">
        <NuxtPage :key="pageKey" />
      </div>
    </div>
  </div>
  <FeedbackHost />
</template>
