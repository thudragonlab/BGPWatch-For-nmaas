<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus'
import { deleteAsList } from '~/api/subscribe'
import { useReload } from '~/composables/useReload'
import SubscribeModal from '~/components/subscribe/SubscribeModal.vue'

const props = defineProps<{
  subscribedAsList: Array<{ _id: string | number }>
  defaultSelected: string[]
  asInfo: Record<string, { name?: string, country?: string }>
}>()

const emit = defineEmits<{ close: [] }>()
const { reload } = useReload()
const selected = ref<string[]>([])
const busy = ref(false)

const options = computed(() =>
  [...props.subscribedAsList].sort((a, b) => Number(a._id) - Number(b._id))
)

function label(id: string | number) {
  const info = props.asInfo[String(id)]
  if (!info?.name && !info?.country) return ''
  return `${info.name || ''}(${info.country || ''})`
}

function applyDefault() {
  selected.value = props.defaultSelected.length
    ? [...props.defaultSelected]
    : options.value.map(item => String(item._id)).slice(0, 5)
}

async function remove(ids: Array<string | number>) {
  busy.value = true
  try {
    const result = await deleteAsList(ids)
    if (result?.message) ElMessage({ message: String(result.message), type: 'success', duration: 1000 })
    reload()
  } finally {
    busy.value = false
  }
}

async function confirmDelete() {
  const text = selected.value.length
    ? `Are you sure unsubscribe ${selected.value.length} AS?`
    : 'Are you sure unsubscribe ALL AS?'
  try {
    await ElMessageBox.confirm(text, 'Delete Selected', { confirmButtonText: 'Yes', cancelButtonText: 'No' })
  } catch {
    return
  }
  await remove(selected.value.length ? selected.value : props.subscribedAsList.map(item => item._id))
}

onMounted(applyDefault)
</script>

<template>
  <SubscribeModal title="Delete ASN" confirm-text="Delete" danger :busy="busy" @close="emit('close')" @confirm="confirmDelete">
    <div class="sub-label">Select ASN:</div>
    <el-select v-model="selected" multiple filterable collapse-tags class="asn-picker">
      <el-option
        v-for="asn in options"
        :key="String(asn._id)"
        :label="String(asn._id)"
        :value="String(asn._id)"
      >
        <span>{{ asn._id }}</span>
        <span class="asn-option-meta">{{ label(asn._id) }}</span>
      </el-option>
    </el-select>
  </SubscribeModal>
</template>
