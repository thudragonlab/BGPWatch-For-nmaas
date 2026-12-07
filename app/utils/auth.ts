/** 会话只放在这一个 localStorage key 里，值为登录/确认接口返回的 data 整对象。 */
export const USER_INFO_KEY = 'userInfo'

/** 由 Consul BGPWatch/pro/frontend/SALT 注入；未加载前为空。 */
let userKeyMark = ''

export function setUserKeyMark(mark: string) {
  if (mark) userKeyMark = mark
}

export function getUserKeyMark() {
  return userKeyMark
}

export interface EmailSetting {
  hijackAlert?: boolean
  prefixChange?: boolean
  todayHijackAlarm?: boolean
  peerChange?: boolean
  asPathChange?: boolean
  [key: string]: unknown
}

/** 已知字段之外的后端配置也要原样保留。 */
export interface UserInfo {
  token?: string
  user_name?: string
  username?: string
  email?: string
  _id?: string
  email_setting?: EmailSetting
  [key: string]: unknown
}

type SessionListener = (user: UserInfo | null) => void

let publishSession: SessionListener = () => {}

/** 由会话组合式函数注册，让写入 localStorage 的同时刷新界面。 */
export function bindSessionPublisher(listener: SessionListener) {
  publishSession = listener
}

function storageAvailable() {
  return typeof localStorage !== 'undefined'
}

export function isUserRecord(value: unknown): value is UserInfo {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function hasIdentity(user: UserInfo) {
  return user.user_name != null || user.username != null || user.email != null || user.token != null || user._id != null
}

/**
 * 登录响应经装饰器后是 { status, data: { status, data: 用户, message } }。
 * 旧拦截器剥掉最外层，页面再保存里面的用户对象。
 * 这里兼容两种存法：直接的用户对象，或误存的内层 { status, data: 用户 }。
 */
export function normalizeUserInfo(value: unknown): UserInfo | null {
  if (!isUserRecord(value)) return null
  const nested = value.data
  if (isUserRecord(nested) && hasIdentity(nested) && !hasIdentity(value)) {
    return nested
  }
  return value
}

/**
 * key 存在且能解析成对象即视为已登录。
 * 不额外要求 token 字段，损坏的 JSON 返回 null 而不是抛错。
 */
export function getUserInfo(): UserInfo | null {
  if (!storageAvailable()) return null
  const raw = localStorage.getItem(USER_INFO_KEY)
  if (!raw) return null
  try {
    const parsed: unknown = JSON.parse(raw)
    return normalizeUserInfo(parsed)
  } catch {
    return null
  }
}

/** 原样保存 data，不挑字段。界面通过 bindSessionPublisher 同步更新。 */
export function setUserInfo(user: UserInfo) {
  if (storageAvailable()) {
    localStorage.setItem(USER_INFO_KEY, JSON.stringify(user))
  }
  publishSession({ ...user })
}

export function clearUserInfo() {
  if (storageAvailable()) {
    localStorage.removeItem(USER_INFO_KEY)
  }
  publishSession(null)
}

export function getToken() {
  const user = getUserInfo()
  if (!user || user.token == null || user.token === '') return ''
  return String(user.token)
}

export function isLoggedIn() {
  return !!getUserInfo()
}

/** 邮件设置保存成功后写回本地，不重新登录。 */
export function saveEmailSetting(setting: EmailSetting) {
  const user = getUserInfo()
  if (!user) return
  user.email_setting = setting
  setUserInfo(user)
}

export function firstQuery(value: unknown) {
  const raw = Array.isArray(value) ? value[0] : value
  return typeof raw === 'string' ? raw : ''
}

/** 重置链接里的 user：base64(decode-key + 用户名)。decode-key 来自 Consul BGPWatch/pro/frontend/SALT。 */
export function encodeUserKey(userName: string) {
  const mark = getUserKeyMark()
  if (!mark) return ''
  return btoa(mark + userName)
}

/** 去掉全部标记后得到用户名。标记在前或在后都能解。 */
export function decodeUserKey(userKey: string) {
  const mark = getUserKeyMark()
  if (!mark) return ''
  try {
    return atob(userKey).split(mark).join('')
  } catch {
    return ''
  }
}
