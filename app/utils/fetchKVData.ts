import { getKV, parseConsulData } from '~/api/consul'

export interface PageKvData {
  jsVar: Record<string, unknown> | null
  cssVar: Record<string, unknown> | null
}

/**
 * 按路由路径批量读页面级 Consul KV（js-var / css-var）。
 * 失败时返回空对象字段，调用方继续用页面默认值。
 */
export async function fetchKVData(routePath: string, kvKeys: string[] = []): Promise<PageKvData> {
  const result: PageKvData = { jsVar: null, cssVar: null }
  if (!routePath || !kvKeys.length) return result

  try {
    const records = await Promise.all(kvKeys.map(kv => getKV(`${routePath}/${kv}`)))
    for (const record of records) {
      const keyName = record.Key.split('/').pop()
      if (keyName === 'css-var') {
        result.cssVar = parseConsulData<Record<string, unknown>>(record)
      } else if (keyName === 'js-var') {
        result.jsVar = parseConsulData<Record<string, unknown>>(record)
      }
    }
  } catch (error) {
    console.warn('KV fetch failed, use default data:', error)
  }

  return result
}
