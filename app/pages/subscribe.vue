<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Download, Message } from '@element-plus/icons-vue'
import { errorText } from '~/composables/useFeedback'
import { getUserInfo } from '~/utils/auth'
import {
  addPrefixSubscribe,
  getAsInfoByList,
  getSubscribedByToken,
  subscribeAsList,
  type SubscribedAs
} from '~/api/subscribe'
import AnomalyTab from '~/components/subscribe/AnomalyTab.vue'
import AsInfoTab from '~/components/subscribe/AsInfoTab.vue'
import PathChangeTab from '~/components/subscribe/PathChangeTab.vue'
import DeleteAsnDialog from '~/components/subscribe/DeleteAsnDialog.vue'
import EmailSettingDialog from '~/components/subscribe/EmailSettingDialog.vue'
import WeekReportDialog from '~/components/subscribe/WeekReportDialog.vue'
import LoginDialog from '~/components/auth/LoginDialog.vue'
import RegisterDialog from '~/components/auth/RegisterDialog.vue'
import { bindAuthGate } from '~/composables/useLoginDialog'

const ASN_TIP = 'You can input an ASN expression , one or more ASN. For example:[1,100]: will subscribe to ASes which ASN range from 1 to 100;4538: will subscribe to AS which ASN is 4538;4538,4134: will subscribe to ASes which ASN are 4538 and 4134'
const PATH_TIP = 'You can input an ASN for prefix subscription. For example: 174 for 5.150.158.0/24'
const PREFIX_PATTERN = /^(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)(?:\/(?:[0-9]|[1-2]\d|3[0-2]))?$/

const now = new Date()
const reportEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
const reportStart = new Date(reportEnd.getTime() - 6 * 24 * 60 * 60 * 1000)
const anomalyStart = new Date(now)
anomalyStart.setDate(now.getDate() - 10)

const ready = ref(false)
const showTab = ref(true)
const selectValue = ref('Subscribe-Asn')
const activeName = ref('ASInfo')
const asnExpress = ref('')
const pathAsn = ref('')
const pathPrefix = ref('')
const subscribedAsList = ref<SubscribedAs[]>([])
const asInfo = ref<Record<string, { name?: string, country?: string }>>({})
const selectedAsns = ref<string[]>([])
const subscribedPrefixes = ref<string[]>([])
const selectedPrefixes = ref<string[]>([])
const showPath = ref(true)
const pathKey = ref(0)
const showDelete = ref(false)
const showReport = ref(false)
const showEmail = ref(false)
const needLogin = ref(false)
const registerOpen = ref(false)
const {
  submitting: loginSubmitting,
  forgetSubmitting,
  error: loginError,
  login: onLogin,
  forget: onForget
} = useAuthLogin()
const LOGIN_HINT = 'Please login first to view the subscription content.'

bindAuthGate({
  active: () => needLogin.value,
  current: () => {
    if (!needLogin.value) return null
    return registerOpen.value ? 'register' : 'login'
  },
  show(view) {
    needLogin.value = true
    registerOpen.value = view === 'register'
  }
})
function notify(text: string, type: 'success' | 'warning' | 'error' | 'info' = 'info', duration = 3000) {
  if (text) ElMessage({ message: text, type, duration })
}

function alertText(text: string) {
  return ElMessageBox.alert(text, '', { confirmButtonText: 'OK' })
}

const pathRef = ref<{
  unSubscribePrefix: (prefixes: string[]) => Promise<{ msg?: string, status?: string | boolean } | undefined>
} | null>(null)

const GUEST_ASN = '4538'
const infoAsn = computed(() => needLogin.value ? GUEST_ASN : selectedAsns.value[0])

const subscribedAsns = computed(() =>
  subscribedAsList.value
    .map(item => String(item._id))
    .sort((a, b) => Number(a) - Number(b))
)
const pathMode = computed(() => activeName.value === 'ASPathChange')

function selectChange() {
  activeName.value = selectValue.value === 'Subscribe-Prefix' ? 'ASPathChange' : 'ASInfo'
}

function onTabChange(name: string | number) {
  changeTab(String(name))
}

function changeTab(name: string) {
  activeName.value = name
  selectValue.value = name === 'ASPathChange' ? 'Subscribe-Prefix' : 'Subscribe-Asn'
  localStorage.setItem('subscribeTab', name)
}

function selectAsn(asn: string) {
  selectedAsns.value = [asn]
}

function selectPrefix(prefix: string) {
  selectedPrefixes.value = selectedPrefixes.value.includes(prefix)
    ? selectedPrefixes.value.filter(item => item !== prefix)
    : [...selectedPrefixes.value, prefix]
}

function onAsnChange(prefixes: string[]) {
  selectedPrefixes.value = []
  subscribedPrefixes.value = prefixes
}

function parseAsnExpress(expr: string) {
  const match = /(?<leftSymbol>\[|\()(?<content>\d+,\d+)(?<rightSymbol>\]|\))/.exec(expr)
  if (match?.groups) {
    const { leftSymbol, rightSymbol, content } = match.groups
    const numbers = content.split(',')
    const min = leftSymbol === '[' ? Number(numbers[0]) : Number(numbers[0]) + 1
    const max = rightSymbol === ']' ? Number(numbers[1]) : Number(numbers[1]) - 1
    if (!Number.isFinite(min) || !Number.isFinite(max) || max < min) return []
    return Array.from({ length: max - min + 1 }, (_, index) => String(min + index))
  }
  if (expr.includes(',')) return expr.split(',').map(item => item.trim()).filter(Boolean)
  return [expr]
}

function mapAsInfo(body: unknown) {
  const map: Record<string, { name?: string, country?: string }> = {}
  if (!body || typeof body !== 'object') return map
  const entries = Array.isArray(body)
    ? body.map(item => [String((item as { _id?: unknown })._id ?? ''), item] as const)
    : Object.entries(body as Record<string, unknown>)
  for (const [key, value] of entries) {
    if (!value || typeof value !== 'object') continue
    const record = value as { _id?: unknown, asn?: unknown, name?: string, country?: string }
    const id = record._id ?? record.asn ?? key
    if (id !== '') map[String(id)] = record
  }
  return map
}

async function loadSubscribed() {
  const result = await getSubscribedByToken()
  subscribedAsList.value = Array.isArray(result?.as_list) ? result.as_list : []
  const ids = subscribedAsList.value.map(item => Number(item._id)).filter(id => Number.isFinite(id))
  if (!ids.length) {
    asInfo.value = {}
    return
  }
  try {
    asInfo.value = mapAsInfo(await getAsInfoByList(ids))
  } catch (error) {
    console.error(error)
  }
}

function requireLogin() {
  if (getUserInfo()) return true
  needLogin.value = true
  return false
}

async function subscribeAs() {
  if (!requireLogin()) return
  const values = parseAsnExpress(asnExpress.value).map(item => Number.parseInt(item, 10))
  if (values.length > 100) {
    await alertText('The number of ASNs should be less than 100')
    return
  }
  try {
    const result = await subscribeAsList(values)
    if (result?.status === 'success' && result.as_list?.length) {
      await loadSubscribed()
      selectedAsns.value = [String(result.as_list[0])]
    }
    if (result?.message) notify(String(result.message), result.status === 'error' ? 'error' : 'success', 1000)
  } catch (error) {
    notify(errorText(error), 'error')
  }
}

async function subscribePrefix() {
  if (!requireLogin()) return
  if (Number.isNaN(Number.parseInt(pathAsn.value, 10))) {
    await alertText('ASN must be a number')
    return
  }
  if (!pathPrefix.value.length) {
    await alertText('Please input prefix')
    return
  }
  if (!PREFIX_PATTERN.test(pathPrefix.value)) {
    await alertText('Format error! Must be IPv4 address or IPv4 prefix')
    return
  }
  showPath.value = false
  try {
    const result = await addPrefixSubscribe(pathPrefix.value, pathAsn.value)
    if (result?.status && result.msg) await alertText(String(result.msg))
  } catch (error) {
    notify(errorText(error), 'error')
  } finally {
    pathKey.value += 1
    showPath.value = true
  }
}

async function deletePrefixes() {
  if (!subscribedPrefixes.value.length) return
  const picked = selectedPrefixes.value.length ? [...selectedPrefixes.value] : [...subscribedPrefixes.value]
  const title = selectedPrefixes.value.length ? 'Delete Selected' : 'Delete All'
  const text = selectedPrefixes.value.length
    ? `Are you sure unsubscribe ${selectedPrefixes.value.length} Prefix?`
    : 'Are you sure unsubscribe ALL Prefix?'
  try {
    await ElMessageBox.confirm(text, title, { confirmButtonText: 'Yes', cancelButtonText: 'No' })
  } catch {
    return
  }
  const result = await pathRef.value?.unSubscribePrefix(picked)
  if (result?.msg) await alertText(String(result.msg))
  selectedPrefixes.value = []
}

onMounted(async () => {
  activeName.value = localStorage.getItem('subscribeTab') || 'ASInfo'
  if (!getUserInfo()) {
    needLogin.value = true
    activeName.value = 'ASInfo'
    selectValue.value = 'Subscribe-Asn'
    ready.value = true
    return
  }
  ready.value = true
  try {
    await loadSubscribed()
    selectedAsns.value = subscribedAsns.value[0] ? [subscribedAsns.value[0]] : []
  } catch (error) {
    notify(errorText(error), 'error')
  }
  selectChange()
})
</script>

<template>
  <div v-if="ready" class="subscribe-page">
    <div v-if="needLogin" class="subscribe-login-mask">
      <LoginDialog
        v-if="!registerOpen"
        contained
        :open="true"
        :hint="LOGIN_HINT"
        :submitting="loginSubmitting"
        :forget-submitting="forgetSubmitting"
        :error="loginError"
        @login="onLogin"
        @forget="onForget"
        @register="registerOpen = true"
      />
      <RegisterDialog v-else v-model:open="registerOpen" contained />
    </div>
    <div class="subscribe-content">
      <div class="input-zone">
        <div class="combined-input">
          <el-select
            v-model="selectValue"
            class="mode-select"
            size="large"
            :title="selectValue === 'Subscribe-Prefix' ? PATH_TIP : ASN_TIP"
            @change="selectChange"
          >
            <el-option label="Subscribe ASN" value="Subscribe-Asn" />
            <el-option label="Subscribe Path" value="Subscribe-Prefix" />
          </el-select>
          <template v-if="pathMode">
            <el-input v-model="pathAsn" class="asn-input" size="large" placeholder="174" @keyup.enter="subscribePrefix">
              <template #prepend>
                <el-tooltip placement="top">
                  <template #content>
                    You can input an ASN for prefix subscription.<br>For example: 174 for 5.150.158.0/24
                  </template>
                  <span class="question-mark">?</span>
                </el-tooltip>
              </template>
            </el-input>
            <el-input v-model="pathPrefix" class="prefix-input" size="large" placeholder="5.150.158.0/24" @keyup.enter="subscribePrefix">
              <template #append>
                <el-button type="primary" size="large" @click="subscribePrefix">Subscribe</el-button>
              </template>
            </el-input>
          </template>
          <el-input v-else v-model="asnExpress" class="express-input" size="large" placeholder="[4538,4630]" @keyup.enter="subscribeAs">
            <template #prepend>
              <el-tooltip placement="top">
                <template #content>
                  You can input an ASN expression , one or more ASN. For example:<br>
                  [1,100]: will subscribe to ASes which ASN range from 1 to 100;<br>
                  4538: will subscribe to AS which ASN is 4538;<br>
                  4538,4134: will subscribe to ASes which ASN are 4538 and 4134
                </template>
                <span class="question-mark">?</span>
              </el-tooltip>
            </template>
            <template #append>
              <el-button type="primary" size="large" @click="subscribeAs">Subscribe</el-button>
            </template>
          </el-input>
        </div>

        <div class="zone-actions">
          <template v-if="pathMode">
            <div v-if="subscribedPrefixes.length" class="asn-chips" :class="{ 'has-selected': selectedPrefixes.length }">
              <div class="asn-scroll">
                <button
                  v-for="prefix in subscribedPrefixes"
                  :key="prefix"
                  type="button"
                  class="asn-chip"
                  :class="{ selected: selectedPrefixes.includes(prefix) }"
                  @click="selectPrefix(prefix)"
                >{{ prefix }}</button>
              </div>
            </div>
            <el-button
              v-if="subscribedPrefixes.length"
              type="danger"
              circle
              class="action-btn delete-all"
              :icon="Delete"
              @click="deletePrefixes"
            >
              <span class="hover-text">{{ selectedPrefixes.length ? `Unsubscribe ${selectedPrefixes.length} Prefix` : 'Unsubscribe All Prefix' }}</span>
            </el-button>
          </template>
          <template v-else>
            <div v-if="subscribedAsns.length" class="asn-chips" :class="{ 'has-selected': selectedAsns.length }">
              <div class="asn-scroll">
                <button
                  v-for="asn in subscribedAsns"
                  :key="asn"
                  type="button"
                  class="asn-chip"
                  :class="{ selected: selectedAsns.includes(asn) }"
                  @click="selectAsn(asn)"
                >{{ asn }}</button>
              </div>
            </div>
            <el-button
              v-if="subscribedAsList.length"
              type="danger"
              circle
              class="action-btn delete-all"
              :icon="Delete"
              @click="showDelete = true"
            >
              <span class="hover-text">{{ selectedAsns.length ? `Unsubscribe ${selectedAsns.length} ASN` : 'Unsubscribe All ASN' }}</span>
            </el-button>
            <el-button
              v-if="subscribedAsList.length"
              type="success"
              circle
              class="action-btn export-week-report"
              :icon="Download"
              @click="showReport = true"
            >
              <span class="hover-text">{{ selectedAsns.length ? `Export ${selectedAsns.length} ASN` : 'Export ASN' }}</span>
            </el-button>
          </template>
          <el-button
            type="info"
            circle
            class="action-btn email-setting"
            :icon="Message"
            @click="showEmail = true"
          >
            <span class="hover-text">Email Setting</span>
          </el-button>
        </div>
      </div>

      <div v-if="showTab" class="tab-card">
        <el-tabs v-model="activeName" type="card" class="subscribe-tabs" @tab-change="onTabChange">
          <el-tab-pane label="Anomaly" name="PrefixHijack">
            <AnomalyTab
              :subscribed-as-list="subscribedAsList"
              :default-start="anomalyStart.getTime()"
              :default-end="now.getTime()"
            />
          </el-tab-pane>
          <el-tab-pane label="AS Info" name="ASInfo">
            <AsInfoTab
              :key="infoAsn || 'none'"
              :input-asn="infoAsn"
              :default-layout="needLogin"
            />
          </el-tab-pane>
          <el-tab-pane v-if="showPath" label="Path Change" name="ASPathChange">
            <PathChangeTab :key="pathKey" ref="pathRef" @asn-change="onAsnChange" />
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>

    <DeleteAsnDialog
      v-if="showDelete"
      :subscribed-as-list="subscribedAsList"
      :default-selected="selectedAsns"
      :as-info="asInfo"
      @close="showDelete = false"
    />
    <WeekReportDialog
      v-if="showReport"
      :subscribed-as-list="subscribedAsList"
      :default-selected="selectedAsns"
      :as-info="asInfo"
      :default-start="reportStart"
      :default-end="reportEnd"
      @close="showReport = false"
    />
    <EmailSettingDialog v-if="showEmail" @close="showEmail = false" />
  </div>
</template>
