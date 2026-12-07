/**
 * Element Plus 的命令式弹层默认不挂在 Nuxt 应用上，层级计数和 el-dialog 各算各的。
 * 删除弹窗先打开后，确认框会落在它后面。挂上之后共用同一套层级。
 */
import { ElMessage, ElMessageBox, ElNotification } from 'element-plus'

export default defineNuxtPlugin((nuxtApp) => {
  const app = nuxtApp.vueApp
  app.use(ElMessage)
  app.use(ElMessageBox)
  app.use(ElNotification)
})
