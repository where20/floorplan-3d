# 家庭服务（工作台 + 看板 + AI 接入层）的容器镜像
#
# 一个容器 = 整个家：
#   /          设计工作台
#   /house/    家庭看板
#   /mcp       AI 接入层（17 个工具）
#   /api/*     工作台与工具的接口
#
# 构建：docker build -t house3d/house .
# 运行：docker run -d -p 8080:3000 -v house-data:/data house3d/house

# ---------- 构建：装依赖 + 构建看板演示站 ----------
FROM node:22-bookworm-slim AS builder
WORKDIR /app
RUN npm i -g pnpm@10.33.0

# 先只拷清单：依赖层能缓存住，改代码不用重装依赖
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/studio/package.json       apps/studio/
COPY apps/dashboard/package.json    apps/dashboard/
COPY apps/agent-server/package.json apps/agent-server/
COPY apps/house/package.json        apps/house/
COPY packages/design-domain/package.json packages/design-domain/
COPY packages/view3d-kit/package.json      packages/view3d-kit/
COPY packages/plan-bridge/package.json     packages/plan-bridge/
COPY packages/agent-core/package.json      packages/agent-core/
RUN pnpm install --frozen-lockfile

COPY . .
# 看板演示站：在线体验用的那份静态站（相对路径资源，subpath 下也能跑）
RUN pnpm --filter @floorplan/dashboard build:demo

# ---------- 运行 ----------
FROM node:22-bookworm-slim AS runtime
WORKDIR /app
RUN npm i -g pnpm@10.33.0

ENV NODE_ENV=production
# 「家」放在卷里：容器删了，家还在
ENV FLOORPLAN_LIVE_HOME=/data/plan.json

COPY . .
RUN pnpm install --prod --frozen-lockfile
COPY --from=builder /app/apps/dashboard/dist-demo /app/apps/dashboard/dist-demo

RUN mkdir -p /data && chown -R node:node /app /data
USER node

EXPOSE 3000
VOLUME ["/data"]

# 健康检查：工作台的健康接口活着就算好
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "apps/house/server.mjs", "--port", "3000", "--host", "0.0.0.0"]
