#!/usr/bin/env bash
# 本机构建 → rsync 到服务器 /var/www/portfolio
# 用法：
#   export DEPLOY_HOST=47.121.130.215
#   export DEPLOY_USER=root          # 建议改为普通 sudo 用户
#   export DEPLOY_PATH=/var/www/portfolio
#   ./deploy/deploy.sh
#
# 依赖：本机 Node 18+、rsync、ssh
# 安全：请使用 SSH 公钥登录，不要在脚本里写密码

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

DEPLOY_HOST="${DEPLOY_HOST:-47.121.130.215}"
DEPLOY_USER="${DEPLOY_USER:-root}"
DEPLOY_PATH="${DEPLOY_PATH:-/var/www/portfolio}"
SSH_PORT="${SSH_PORT:-22}"

echo "==> Build"
npm ci
npm run build

if [[ ! -d dist ]]; then
  echo "dist/ missing after build" >&2
  exit 1
fi

echo "==> Ensure remote dir ${DEPLOY_USER}@${DEPLOY_HOST}:${DEPLOY_PATH}"
ssh -p "$SSH_PORT" "${DEPLOY_USER}@${DEPLOY_HOST}" "mkdir -p '${DEPLOY_PATH}'"

echo "==> rsync dist/ → remote"
rsync -avz --delete \
  -e "ssh -p ${SSH_PORT}" \
  dist/ \
  "${DEPLOY_USER}@${DEPLOY_HOST}:${DEPLOY_PATH}/"

echo "==> Done. Site root: https://candyman.asia/"
echo "    Remember: Caddyfile must point root to ${DEPLOY_PATH} and keep /clash/* proxy."
