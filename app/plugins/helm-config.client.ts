import { loadHelmJsVar } from '~/utils/helmConfig'

/** 启动时拉 Global/Email 与 BGPWatch/pro/frontend/SALT，供联系邮箱与 decode-key 使用。 */
export default defineNuxtPlugin(async () => {
  await loadHelmJsVar()
})
