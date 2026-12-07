<script setup lang="ts">
import { ElMessage } from 'element-plus'
import { errorText } from '~/composables/useFeedback'
import { getUserInfo, saveEmailSetting, type EmailSetting } from '~/utils/auth'
import { updateEmailSetting } from '~/api/subscribe'
import SubscribeModal from '~/components/subscribe/SubscribeModal.vue'

const emit = defineEmits<{ close: [] }>()

const form = reactive<Required<Pick<EmailSetting, 'hijackAlert' | 'prefixChange' | 'todayHijackAlarm' | 'peerChange' | 'asPathChange'>>>({
  hijackAlert: true,
  prefixChange: true,
  todayHijackAlarm: true,
  peerChange: true,
  asPathChange: true
})
const stored = ref<EmailSetting>({})
const busy = ref(false)

onMounted(() => {
  const setting = getUserInfo()?.email_setting
  if (!setting) return
  stored.value = { ...setting }
  form.hijackAlert = setting.hijackAlert !== false
  form.prefixChange = setting.prefixChange !== false
  form.todayHijackAlarm = setting.todayHijackAlarm !== false
  form.peerChange = setting.peerChange !== false
  form.asPathChange = setting.asPathChange !== false
})

async function save() {
  if (busy.value) {
    ElMessage('Update is already in progress, please wait...')
    return
  }
  busy.value = true
  try {
    const setting = { ...stored.value, ...form }
    await updateEmailSetting(setting)
    saveEmailSetting(setting)
    ElMessage.success('Email settings updated successfully!')
  } catch (error) {
    console.error(error)
    ElMessage.error(errorText(error) || 'Failed to update email settings, please try again.')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <SubscribeModal title="Email Setting" confirm-text="OK" :busy="busy" @close="emit('close')" @confirm="save">
    <p class="email-tip"><strong>⚠ Tip:</strong> The minimum update interval is 5 minutes.</p>
    <section class="email-section">
      <h3>Hijack Alert</h3>
      <label class="email-row">Hijack Alert <el-switch v-model="form.hijackAlert" :disabled="busy" /></label>
    </section>
    <section class="email-section">
      <h3>Subscribe Alarm</h3>
      <label class="email-row">Prefix Change <el-switch v-model="form.prefixChange" :disabled="busy" /></label>
      <label class="email-row">Today Hijack Alarm <el-switch v-model="form.todayHijackAlarm" :disabled="busy" /></label>
      <label class="email-row">Peer Change <el-switch v-model="form.peerChange" :disabled="busy" /></label>
      <label class="email-row">Path Change <el-switch v-model="form.asPathChange" :disabled="busy" /></label>
    </section>
    <p v-if="busy" class="loading-text">Updating email settings...</p>
  </SubscribeModal>
</template>
