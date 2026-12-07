<script setup lang="ts">
defineProps<{
  open: boolean
  title: string
  busy?: boolean
  centered?: boolean
  /** 不挂到 body，由外层遮罩定位。用于只挡住主内容、不挡住侧栏。 */
  contained?: boolean
  /** 嵌入遮罩时是否显示关闭按钮。 */
  closable?: boolean
  /** 注册表单用更宽的卡片，标题靠左。 */
  wide?: boolean
  /** 遮罩类名。侧栏登录框用它避开菜单。 */
  modalClass?: string
}>()

const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <div
    v-if="contained"
    v-show="open"
    class="auth-gate-dialog"
    :class="{ 'is-wide': wide }"
    role="dialog"
    aria-modal="true"
    :aria-label="title"
  >
    <button
      v-if="closable"
      type="button"
      class="auth-icon-btn auth-gate-close"
      aria-label="Close"
      :disabled="busy"
      @click="emit('close')"
    >
      ×
    </button>
    <h2>{{ title }}</h2>
    <slot />
  </div>
  <el-dialog
    v-else
    :model-value="open"
    :title="title"
    :width="centered ? '480px' : '560px'"
    :modal-class="modalClass"
    append-to-body
    :close-on-click-modal="!busy"
    :close-on-press-escape="!busy"
    :show-close="!busy"
    :class="{ 'auth-dialog-centered': centered }"
    @update:model-value="(value: boolean) => { if (!value) emit('close') }"
    @close="emit('close')"
  >
    <slot />
  </el-dialog>
</template>
