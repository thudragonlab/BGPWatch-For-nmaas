<script setup lang="ts">
import type { HealthResp } from '~/api'

type CardStatus = 'loading' | 'success' | 'error'

const props = defineProps<{
  /** 卡片标题。 */
  title: string
  /** 三态：loading / success / error。 */
  status: CardStatus
  /** 最终请求地址，用于展示。 */
  endpoint: string
  /** 当前 apiBase，用于排查环境差异。 */
  apiBase: string
  /** 成功时的响应体。 */
  data?: HealthResp | null
  /** 失败时的业务错误码。 */
  errorCode?: string
  /** 失败时的可读错误信息。 */
  errorMessage?: string
  /** 失败时的 HTTP 状态码（网络错误时为 null）。 */
  errorStatus?: number | null
  /** 上次检查时间。 */
  checkedAt?: string
  /** 运行时长文本。 */
  uptime?: string
}>()

const emit = defineEmits<{ (event: 'retry'): void }>()

const statusLabel = computed(() => {
  switch (props.status) {
    case 'success':
      return 'success'
    case 'error':
      return 'error'
    default:
      return 'loading'
  }
})

const statusText = computed(() => {
  switch (props.status) {
    case 'success':
      return '请求成功'
    case 'error':
      return '请求失败'
    default:
      return '请求中…'
  }
})
</script>

<template>
  <article class="hello-card" :data-status="statusLabel">
    <header class="card-head">
      <div class="card-title-wrap">
        <span class="status-dot" aria-hidden="true" />
        <div>
          <h2>{{ title }}</h2>
          <p class="card-endpoint"><code>{{ endpoint }}</code></p>
        </div>
      </div>

      <span class="status-badge" role="status">
        <span class="status-dot" aria-hidden="true" />
        {{ statusText }}
      </span>
    </header>

    <!-- loading -->
    <div v-if="status === 'loading'" class="card-body" aria-busy="true">
      <div class="skeleton-row" />
      <div class="skeleton-row short" />
      <p class="muted">正在通过 <code>{{ apiBase }}</code> 请求健康检查接口…</p>
    </div>

    <!-- success -->
    <div v-else-if="status === 'success'" class="card-body">
      <dl class="kv-grid">
        <div class="kv">
          <dt>服务状态</dt>
          <dd class="ok">{{ data?.status ?? 'unknown' }}</dd>
        </div>
        <div class="kv">
          <dt>版本</dt>
          <dd>{{ data?.version ?? '—' }}</dd>
        </div>
        <div class="kv">
          <dt>运行时长</dt>
          <dd>{{ uptime || '—' }}</dd>
        </div>
        <div class="kv">
          <dt>检查时间</dt>
          <dd>{{ checkedAt || '—' }}</dd>
        </div>
      </dl>

      <pre v-if="data" class="raw-json">{{ JSON.stringify(data, null, 2) }}</pre>
    </div>

    <!-- error -->
    <div v-else class="card-body">
      <div class="error-banner">
        <span class="error-code">{{ errorCode || 'UNKNOWN' }}</span>
        <p class="error-message">{{ errorMessage || '请求失败，请稍后重试' }}</p>
        <p v-if="errorStatus" class="muted">HTTP 状态码：{{ errorStatus }}</p>
      </div>
      <p class="muted">
        请确认后端已监听 <code>127.0.0.1:5001</code>，或检查
        <code>NUXT_PUBLIC_API_BASE</code> 配置。
      </p>
    </div>

    <footer class="card-foot">
      <button type="button" class="retry-btn" :disabled="status === 'loading'" @click="emit('retry')">
        {{ status === 'loading' ? '请求中…' : '重新检查' }}
      </button>
      <span v-if="checkedAt && status !== 'success'" class="muted">上次检查：{{ checkedAt }}</span>
    </footer>
  </article>
</template>
