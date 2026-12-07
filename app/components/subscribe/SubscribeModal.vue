<script setup lang="ts">
defineProps<{
  title: string
  confirmText: string
  danger?: boolean
  busy?: boolean
}>()

const emit = defineEmits<{
  close: []
  confirm: []
}>()
</script>

<template>
  <el-dialog
    :model-value="true"
    :title="title"
    width="600px"
    append-to-body
    @close="emit('close')"
  >
    <slot />
    <template #footer>
      <el-button @click="emit('close')">Cancel</el-button>
      <el-button
        :type="danger ? 'danger' : 'primary'"
        :loading="busy"
        @click="emit('confirm')"
      >
        {{ confirmText }}
      </el-button>
    </template>
  </el-dialog>
</template>
