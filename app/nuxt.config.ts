// Nuxt 3 配置：统一 API 前缀为 /myapi，开发环境走 Nitro devProxy，生产走 runtimeConfig。
export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',

  // 开启 Nuxt DevTools，便于本地排查请求与 SSR 行为。
  devtools: { enabled: true },

  modules: ['@nuxt/eslint', '@element-plus/nuxt'],

  // vue-echarts 发布的是 ESM 组件，交给 Nuxt 转译，避免开发和生产打包不一致。
  build: {
    transpile: ['vue-echarts']
  },

  vite: {
    optimizeDeps: {
      include: [
        'vue-echarts',
        'echarts/core',
        'echarts/charts',
        'echarts/components',
        'echarts/renderers'
      ]
    }
  },

  typescript: {
    strict: true,
    // 默认不在 dev/build 中做全量类型检查，可单独执行 `nuxt typecheck`。
    typeCheck: false
  },

  // 全局样式（assets/ 目录同时作为静态资源入口）。
  css: ['~/assets/css/theme.css', '~/assets/css/main.css', '~/assets/css/sidebar.css', '~/assets/css/auth.css', '~/assets/css/subscribe.css', '~/assets/css/element.css'],

  app: {
    head: {
      title: 'BGPWatch',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'BGPWatch 前端（Nuxt 3 + Helm）' }
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }]
    }
  },

  // 生产/运行时的公共配置。
  // 默认 '/myapi'：由 Ingress 或网关把 /myapi 转发到后端；
  // 也可通过 NUXT_PUBLIC_API_BASE 覆盖为完整地址（如 https://bgpwatch.cgtf.net/myapi）。
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || '/myapi'
    }
  },

  routeRules: {
    '/': { redirect: '/subscribe' }
  },

  nitro: {
    // 仅开发环境生效：浏览器请求 /myapi/** 时，转发到本地后端 127.0.0.1:5001。
    // target 自带 /myapi 前缀且不做路径重写，因此 /myapi/health -> http://127.0.0.1:5001/myapi/health。
    devProxy: {
      '/myapi': {
        // target: 'http://127.0.0.1:5001/myapi',
        target: `https://bgpwatch.cgtf.net/myapi`,
        changeOrigin: true
      }
    }
  }
})
