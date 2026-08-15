#!/usr/bin/env bash
# 本机构建 Docker 镜像并传到服务器加载运行（服务器不执行 npm build）
#
# 用法：
#   export DEPLOY_HOST=47.121.130.215
#   export DEPLOY_USER=root
#   ./deploy/docker-deploy.sh
#
# 可选：
#   IMAGE_NAME=portfolio:latest
#   REMOTE_DIR=/opt/portfolio
#   SSH_PORT=22

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

DEPLOY_HOST="${DEPLOY_HOST:-47.121.130.215}"
DEPLOY_USER="${DEPLOY_USER:-root}"
SSH_PORT="${SSH_PORT:-22}"
IMAGE_NAME="${IMAGE_NAME:-portfolio:latest}"
REMOTE_DIR="${REMOTE_DIR:-/opt/portfolio}"
TAR_NAME="portfolio-image.tar.gz"

echo "==> [local] docker build ${IMAGE_NAME}"
docker build -t "${IMAGE_NAME}" .

echo "==> [local] docker save → ${TAR_NAME}"
docker save "${IMAGE_NAME}" | gzip > "${TAR_NAME}"
ls -lh "${TAR_NAME}"

echo "==> [remote] mkdir ${REMOTE_DIR}"
ssh -p "${SSH_PORT}" "${DEPLOY_USER}@${DEPLOY_HOST}" "mkdir -p '${REMOTE_DIR}'"

echo "==> [local] scp image + compose"
scp -P "${SSH_PORT}" "${TAR_NAME}" "${DEPLOY_USER}@${DEPLOY_HOST}:${REMOTE_DIR}/"
scp -P "${SSH_PORT}" docker-compose.yml "${DEPLOY_USER}@${DEPLOY_HOST}:${REMOTE_DIR}/"

echo "==> [remote] docker load && compose up"
ssh -p "${SSH_PORT}" "${DEPLOY_USER}@${DEPLOY_HOST}" bash -s <<EOF
set -euo pipefail
cd '${REMOTE_DIR}'
gunzip -c '${TAR_NAME}' | docker load
docker compose up -d --force-recreate
docker ps --filter name=portfolio
docker image prune -f >/dev/null || true
# 可选：删掉 tar 省磁盘
# rm -f '${TAR_NAME}'
EOF

echo "==> Done."
echo "    容器: 127.0.0.1:8088 → nginx 静态站"
echo "    请用 Caddy reverse_proxy 到 8088，并保留 /clash/*（见 deploy/Caddyfile.docker.example）"
echo "    测试: curl -sI http://127.0.0.1:8088/   （在服务器上）"
