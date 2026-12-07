<script setup lang="ts">
const model = defineModel<string>({ required: true })

withDefaults(defineProps<{
  label: string
  type?: 'text' | 'email' | 'password'
  autocomplete?: string
  name?: string
  placeholder?: string
  error?: string
  wide?: boolean
}>(), {
  type: 'text',
  autocomplete: 'off',
  name: '',
  placeholder: '',
  error: '',
  wide: false
})
</script>

<template>
  <el-form-item
    :label="label"
    :error="error"
    :label-width="wide ? '150px' : '100px'"
  >
    <el-input
      v-model="model"
      :name="name || undefined"
      :type="type === 'password' ? 'password' : 'text'"
      :autocomplete="autocomplete"
      :placeholder="placeholder || undefined"
      :show-password="type === 'password'"
      spellcheck="false"
    />
  </el-form-item>
</template>
