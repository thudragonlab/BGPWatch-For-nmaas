# ---------- 构建阶段 ----------
FROM node:22-alpine AS builder

WORKDIR /app

# 1. 告诉 corepack 从淘宝镜像下载 yarn
ENV COREPACK_NPM_REGISTRY=https://registry.npmmirror.com

# 启用 corepack
RUN corepack enable

# 先复制依赖清单，最大化利用 Docker 层缓存。
COPY package.json yarn.lock ./

# 2. 顺便把 yarn 的全局下载源也切到淘宝，防止拉取项目依赖时超时
RUN yarn config set registry https://registry.npmmirror.com

RUN yarn install --frozen-lockfile

# 复制源码并执行 Nuxt 构建
COPY . .
ENV NITRO_PRESET=node-server
RUN yarn build


# ---------- 运行阶段 ----------
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NITRO_PRESET=node-server \
    PORT=3000

COPY --from=builder --chown=1000:1000 /app/.output ./.output
COPY --from=builder --chown=1000:1000 /app/package.json ./package.json

USER 1000

EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]