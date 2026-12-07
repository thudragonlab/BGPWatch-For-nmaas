# BGPWatch-helm 根目录构建入口。
# 用法示例：make release

IMAGE_NAME ?= bgpwatch-frontend
IMAGE_TAG  ?= latest
CHART_NAME ?= bgpwatch-helm
CHART_VER  ?= 0.1.0

.PHONY: install dev build docker lint chart release all clean

## 安装前端依赖（使用 yarn 1.22 经典版 + frozen lockfile）
install:
	cd app && yarn install --frozen-lockfile

## 启动本地开发服务器（http://localhost:3000）
dev:
	cd app && yarn dev

## 构建 Nuxt 产物（app/.output）
build:
	cd app && yarn build

## 构建 Docker 镜像
docker:
	docker build -f app/Dockerfile -t $(IMAGE_NAME):$(IMAGE_TAG) app

## 校验 Helm Chart
lint:
	helm lint .

## 打包 Helm Chart 到 dist/
## 注意：产物版本取自 Chart.yaml 的 version，需与 CHART_VER 保持一致。
chart:
	@mkdir -p dist
	@echo "Packaging $(CHART_NAME)-$(CHART_VER).tgz ..."
	helm package . -d ./dist
	@ls -1 dist/$(CHART_NAME)-*.tgz

## 一键发布：安装依赖 -> 构建前端 -> 构建镜像 -> 打包 Chart
release: install build docker chart
	@echo "Done. Helm chart is available under ./dist"

## release 的别名
all: release

## 清理构建产物
clean:
	rm -rf dist app/.output app/.nuxt
