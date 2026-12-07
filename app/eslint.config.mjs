// @ts-check
// ESLint 扁平配置：复用 @nuxt/eslint 生成的规则（由 `nuxt prepare` 产出）。
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  rules: {
    // 请求层需要输出调试日志。
    'no-console': 'off'
  }
})
