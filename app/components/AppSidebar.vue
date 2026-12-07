<script setup lang="ts">
import { Expand, Fold } from '@element-plus/icons-vue'
import AccountPanel from '~/components/auth/AccountPanel.vue'
import { getGlobalKV, parseConsulData } from '~/api/consul'
import { getContactEmail, loadHelmJsVar } from '~/utils/helmConfig'

defineProps<{
  /** 桌面端收起为窄栏。默认收起，和旧侧栏一致。 */
  collapsed: boolean
  /** 侧栏宽度恢复后再挂账号区，避免收起状态闪一下。 */
  layoutReady: boolean
}>()

const emit = defineEmits<{
  toggleCollapse: []
}>()

const accountRef = ref<{
  openLogin: () => void
  login: { LoginVisible: boolean, open: () => void } | null
} | null>(null)

defineExpose({
  openLogin() {
    accountRef.value?.openLogin()
  },
  get login() {
    return accountRef.value?.login
  }
})

const route = useRoute()

const FULL_SITE = 'https://bgpwatch.cgtf.net/#/'

interface FooterLink {
  name: string
  href: string
}

const DEFAULT_LINKS: FooterLink[] = [
  { name: 'CGTF', href: 'https://www.cgtf.net/#/' },
  { name: 'BGPer', href: 'https://www.bgper.net/' },
  { name: 'BGP Watch', href: FULL_SITE },
  { name: 'Looking Glass', href: 'http://lg.cgtf.net' },
  { name: 'CGTF RIS', href: 'https://bgp.cgtf.net/' },
  { name: 'Gperf', href: 'http://gperf.cgtf.net/' }
]

const links = ref<FooterLink[]>([...DEFAULT_LINKS])
const email = ref(getContactEmail())

onMounted(() => {
  // 友链：旧项目 Global/Footer
  getGlobalKV('/v1/kv/Global/Footer?dc=dc1')
    .then((res) => {
      links.value = parseConsulData<FooterLink[]>(res)
    })
    .catch((err) => {
      console.error('Failed to fetch footer links:', err)
      links.value = [...DEFAULT_LINKS]
    })

  // 联系邮箱 Global/Email + decode-key BGPWatch/pro/frontend/SALT
  loadHelmJsVar()
    .then(() => {
      email.value = getContactEmail()
    })
    .catch((err) => {
      console.error('Failed to fetch helm config:', err)
    })
})
</script>

<template>
  <aside class="sidebar" :class="{ collapsed }">
    <div class="logo-section" :class="{ hidden: collapsed }">
      <div class="logo">
        <img src="/logo-row.svg" alt="BGPWatch">
      </div>
    </div>

    <div class="nav-section">
      <NuxtLink
        to="/subscribe"
        class="nav-item"
        :class="{ active: route.path === '/subscribe' || route.path === '/' }"
        :title="collapsed ? 'Subscription' : undefined"
      >
        <i class="nav-icon icon-menu-subscription" aria-hidden="true" />
        <span class="nav-text">Subscription</span>
      </NuxtLink>

      <a
        class="nav-item nav-full"
        :href="FULL_SITE"
        target="_blank"
        rel="noopener noreferrer"
        :title="collapsed ? 'Full BGP Watch' : 'Open the full BGP Watch'"
      >
        <svg class="full-mark" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M14 5h5v5" />
          <path d="M19 5 10.5 13.5" />
          <path d="M19 13.5V19H5V5h5.5" />
        </svg>
        <span class="nav-text">Full Version</span>
      </a>

      <div v-if="!collapsed" class="pageinfo">
        <div class="pageinfo-links">
          <a
            v-for="item in links"
            :key="item.name"
            :href="item.href"
            target="_blank"
            rel="noopener noreferrer"
          >{{ item.name }}</a>
        </div>
        <div class="pageinfo-copy">
          <div>Copyright:DragonLab</div>
          <div v-if="email">Contact:{{ email }}</div>
        </div>
      </div>
    </div>

    <!-- <div class="search-section">
      <form v-if="!collapsed" class="search-expanded" @submit.prevent>
        <div class="search-input-wrap">
          <input
            v-model="searchQuery"
            class="search-input"
            type="text"
            placeholder="Ask BGPWatch AI..."
            aria-label="Ask BGPWatch AI"
          >
          <button class="search-btn" type="submit" aria-label="Search">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16.5 20 20.5" />
            </svg>
          </button>
        </div>
      </form>
      <div v-else class="search-collapsed">
        <button class="collapsed-search-btn" type="button" aria-label="Ask BGPWatch AI">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 16.5 4.5 20l3.8-1.2A8.2 8.2 0 1 0 6 16.5Z" />
          </svg>
        </button>
      </div>
    </div> -->

    <div class="user-section">
      <ClientOnly>
        <AccountPanel
          v-if="layoutReady"
          ref="accountRef"
          :icon-only="collapsed"
        />
      </ClientOnly>
      <el-button
        class="toggle-btn"
        :icon="collapsed ? Expand : Fold"
        :aria-expanded="!collapsed"
        :aria-label="collapsed ? '展开侧边栏' : '收起侧边栏'"
        @click="emit('toggleCollapse')"
      />
    </div>
  </aside>
</template>
