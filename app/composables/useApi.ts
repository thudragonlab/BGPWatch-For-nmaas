import type { FetchOptions } from 'ofetch'
import type { AsyncDataOptions } from 'nuxt/app'
import { fetchHealth, type HealthResp } from '~/api'
import { request } from '~/utils/request'

/**
 * 对 useAsyncData 的通用封装：传入唯一 key 与请求函数即可。
 * 默认保持 useAsyncData 的默认行为（SSR + 客户端缓存）。
 */
export function useApiData<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: AsyncDataOptions<T> = {}
) {
  return useAsyncData<T>(key, fetcher, options)
}

/**
 * 按 URL 发起请求的便捷封装，默认只在客户端执行，
 * 避免后端不可用时 SSR 阶段抛出异常导致整页不可用。
 */
export function useApiRequest<T>(
  key: string,
  url: string,
  options: FetchOptions = {}
) {
  return useAsyncData<T>(key, () => request<T>(url, options), { server: false })
}

/**
 * 健康检查组合式函数：首页使用，客户端请求 /myapi/health。
 * server: false 保证后端未启动时页面依然能渲染出 error 状态，而不是白屏。
 */
export function useHealth() {
  return useApiData<HealthResp>('bgpwatch:health', fetchHealth, { server: false })
}
