/** 通用格式化工具（被页面与组件直接调用）。 */

/**
 * 格式化日期时间，非法输入返回空字符串而不是 "Invalid Date"。
 *
 * @example formatDateTime('2026-11-05T02:00:00Z') // 2026/11/5 10:00:00
 */
export function formatDateTime(
  value: string | number | Date | null | undefined,
  locale = 'zh-CN'
): string {
  if (value === null || value === undefined || value === '') return ''

  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).format(date)
}

/**
 * 把后端返回的秒级 uptime 格式化为可读文本。
 *
 * @example formatUptime(7322) // 2h 2m 2s
 */
export function formatUptime(seconds: number | null | undefined): string {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0) {
    return '—'
  }

  const total = Math.floor(seconds)
  const days = Math.floor(total / 86400)
  const hours = Math.floor((total % 86400) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const rest = total % 60

  const parts = [
    days > 0 ? `${days}d` : '',
    hours > 0 ? `${hours}h` : '',
    minutes > 0 ? `${minutes}m` : '',
    `${rest}s`
  ].filter(Boolean)

  return parts.join(' ')
}
