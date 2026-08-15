# syntax=docker/dockerfile:1
# 本机构建镜像；服务器只 docker run / compose up，不要在 1.6G 机器上 build。
#
#   docker build -t portfolio:latest .
#   docker save portfolio:latest | gzip > portfolio-image.tar.gz

# ---------- build ----------
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---------- runtime (tiny) ----------
FROM nginx:1.27-alpine AS runtime

# SPA + 静态 html
COPY deploy/nginx.docker.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

# 非 root 更安全：官方 alpine 镜像已用 nginx 用户读静态文件
EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1

CMD ["nginx", "-g", "daemon off;"]
