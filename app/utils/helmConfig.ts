import { getGlobalKV, getKV, parseConsulData } from '~/api/consul'
import { setUserKeyMark } from '~/utils/auth'

/** Consul UI：`ui/dc1/kv/Global/Email/edit` */
const EMAIL_KV = '/v1/kv/Global/Email?dc=dc1'

/** Consul UI：`ui/dc1/kv/BGPWatch/pro/frontend/SALT/edit` */
const SALT_KV = 'SALT'

let cachedEmail = ''
let loading: Promise<void> | null = null

/** 同步读已缓存的联系邮箱；未加载或缺失时为空串。 */
export function getContactEmail() {
  return cachedEmail
}

/**
 * 拉取联系邮箱（Global/Email）与 decode-key（BGPWatch/pro/frontend/SALT）。
 * 多次调用共用同一个 Promise。
 */
export async function loadHelmJsVar() {
  if (loading) return loading
  loading = Promise.all([loadContactEmail(), loadDecodeKey()])
    .then(() => undefined)
    .catch((error) => {
      console.warn('Helm config fetch failed:', error)
      loading = null
    })
  return loading
}

async function loadContactEmail() {
  try {
    const record = await getGlobalKV(EMAIL_KV)
    const value = parseConsulData<unknown>(record)
    cachedEmail = typeof value === 'string' ? value : ''
  } catch (error) {
    console.warn('Global Email fetch failed:', error)
    cachedEmail = ''
  }
}

async function loadDecodeKey() {
  try {
    const record = await getKV(SALT_KV, { env: 'pro' })
    const value = parseConsulData<unknown>(record)
    if (typeof value === 'string' && value) {
      setUserKeyMark(value)
      return
    }
    // 兼容对象写法：{ "decode-key": "..." } 或 { "SALT": "..." }
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      const obj = value as Record<string, unknown>
      const mark = obj['decode-key'] ?? obj.SALT ?? obj.salt
      if (typeof mark === 'string' && mark) {
        setUserKeyMark(mark)
      }
    }
  } catch (error) {
    console.warn('BGPWatch/pro/frontend/SALT fetch failed:', error)
  }
}
