/** 与现网注册邮箱校验保持同一条正则，错误文案里的 invaild 也是现网拼写。 */
export const EMAIL_PATTERN = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/

export function userNameError(value: string) {
  if (!value) return 'Please input userName'
  if (!/^[a-zA-Z0-9_]+$/.test(value)) return 'Only letters, numbers, and _'
  return ''
}

export function requiredPasswordError(value: string) {
  if (!value) return 'Please input password'
  return ''
}

export function confirmPasswordError(password: string, confirm: string) {
  if (!confirm) return 'Please input password again'
  if (confirm !== password) return 'The two passwords are inconsistent!'
  return ''
}

export function emailError(value: string) {
  if (!value) return 'Please input email'
  if (!EMAIL_PATTERN.test(value)) return 'Email is invaild'
  return ''
}

/** 最少 6 位只用于重置密码页。 */
export function resetPasswordError(value: string) {
  if (!value) return 'Please input password'
  if (value.length < 6) return 'Password must be at least 6 characters'
  return ''
}

function isIPv4(value: string) {
  const parts = value.split('.')
  if (parts.length !== 4) return false
  return parts.every((part) => {
    if (!/^\d{1,3}$/.test(part)) return false
    const n = Number(part)
    return n >= 0 && n <= 255
  })
}

function isIPv6(value: string) {
  if (!value.includes(':')) return false
  try {
    const url = new URL(`http://[${value}]/`)
    return url.hostname.startsWith('[')
  } catch {
    return false
  }
}

export function isIpAddress(value: string) {
  const ip = value.trim()
  if (!ip) return false
  return isIPv4(ip) || isIPv6(ip)
}
