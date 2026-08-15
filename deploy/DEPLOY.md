# 部署到 candyman.asia（对照桌面《服务器配置.md》）

## 服务器现状（摘要）

| 项 | 值 |
| --- | --- |
| IP | `47.121.130.215` |
| 域名 | `candyman.asia` / `www` → 301 到主域 |
| 反代 | **Caddy** 自动 HTTPS（Let’s Encrypt） |
| 根路径 | 当前空白页，适合挂作品集 |
| 已占用 | `/clash/*` → 本机 mihomo `9090`（**必须保留**） |
| 内存 | 仅约 **1.6 GiB**，静态站最合适，勿在本机跑重构建 |

> 安全：配置文档里的 root 密码不要写进仓库、不要贴到聊天记录长期保存。尽快改密钥登录并轮换密码。

---

## 推荐架构（最省内存）

```text
本机 / CI
  npm run build  →  dist/

rsync dist/  →  服务器 /var/www/portfolio/

Caddy (443)
  /clash/*     → 127.0.0.1:9090
  其它请求     → /var/www/portfolio  (SPA + 静态文件)
```

**不要**在 1.6G 内存机器上 `npm run build`（容易 OOM）。在本地或 CI 构建后只上传 `dist/`。

---

## 一、本机构建

```bash
cd person-threejs
npm ci
npm run build
# 产出 dist/
```

确认 `dist/` 内含：

- `index.html`
- `assets/`（js/css/图片/模型等）
- 若构建把 `public/` 拷入 dist：应有 `privacy.html`、`legal.html`、`fonts/`、`meta/`、`resume-*.pdf`

Vite 默认会把 `public/` 原样拷到 `dist/` 根目录。

---

## 二、上传到服务器

### 方式 A：一键脚本（推荐）

```bash
export DEPLOY_HOST=47.121.130.215
export DEPLOY_USER=root          # 建议改成普通 sudo 用户
export DEPLOY_PATH=/var/www/portfolio
chmod +x deploy/deploy.sh
./deploy/deploy.sh
```

### 方式 B：手动 rsync

```bash
ssh root@47.121.130.215 'mkdir -p /var/www/portfolio'
rsync -avz --delete dist/ root@47.121.130.215:/var/www/portfolio/
```

---

## 三、改 Caddy（保留 Clash）

1. 备份现配置：

```bash
cp /etc/caddy/Caddyfile /etc/caddy/Caddyfile.bak.portfolio-$(date +%Y%m%d%H%M%S)
```

2. 参考仓库内 `deploy/Caddyfile.example`，把根域名站点块改成：

- `handle_path /clash/*` → `127.0.0.1:9090`（与现网一致）
- 默认 `handle` → `root * /var/www/portfolio` + `try_files {path} /index.html`

3. 校验并重载：

```bash
caddy validate --config /etc/caddy/Caddyfile
systemctl reload caddy
```

4. 验证：

```bash
curl -I https://candyman.asia/
curl -I https://candyman.asia/privacy.html
curl -I https://candyman.asia/legal.html
curl -I https://candyman.asia/clash/ui/
```

| URL | 期望 |
| --- | --- |
| `/` | 作品集首页 |
| `/project/flotation` 等 | SPA 正常（回退 index.html） |
| `/privacy.html` `/legal.html` | 独立静态页，不是首页 |
| `/clash/ui/` | 仍是 mihomo UI |

---

## 四、资源是否都在仓库

已全部在项目内，**不依赖本机 `D:\...` 路径**：

| 类型 | 路径 |
| --- | --- |
| 3D 模型/贴图/音频 | `src/assets/models|textures|music|sounds` + 根 `sounds/` |
| 浮选 / LogiFlow 图 | `src/assets/images/projects/{flotation,logiflow}/` |
| 封面 | `src/assets/thumbnails/` |
| 隐私法律字体简历 | `public/` |

构建后都会进 `dist/`。上线前在本机 `npm run build` 成功即可。

---

## 五、内存与权限建议

- 站点目录属主建议：`chown -R caddy:caddy /var/www/portfolio`（或 www-data，与 Caddy 运行用户一致）
- 权限：`find /var/www/portfolio -type d -exec chmod 755 {} \;`，文件 `644`
- 勿在公网暴露 9090；只走 Caddy `/clash`
- 发版后若样式旧，清 CDN/浏览器缓存，或确认 hashed assets 已更新

---

## 六、发版检查清单

- [ ] `npm run build` 本地成功
- [ ] `rsync` 到 `/var/www/portfolio`
- [ ] Caddy 保留 `/clash/*`
- [ ] `https://candyman.asia/` 打开作品集
- [ ] 精选四项目可点开
- [ ] 隐私 / 法律 html 可打开
- [ ] 符号社 App Store 外链可点
- [ ] Clash UI 仍可登录

---

## 七、安全（强烈建议）

文档里的 root 明文密码应尽快：

1. 配置 SSH 公钥登录
2. 关闭密码/root 登录
3. **轮换密码**
4. 从明文笔记中删除密码

本仓库的 `deploy/` **不含任何密码**。

---

## 八、Docker 部署（推荐，避免服务器卡死）

服务器只有约 **1.6G 内存**，不要在服务器上 `npm run build`。

### 流程

```text
本机 Docker build（含 npm build）
    ↓
docker save | gzip → portfolio-image.tar.gz
    ↓
scp 到服务器 → docker load
    ↓
docker compose up -d   # 仅 Nginx，限内存 96MB
    ↓
Caddy reverse_proxy 127.0.0.1:8088
（/clash/* 仍转发 mihomo）
```

### 一键（本机有 Docker 时）

```bash
export DEPLOY_HOST=47.121.130.215
export DEPLOY_USER=root
./deploy/docker-deploy.sh
```

### 服务器上 Caddy

参考 `deploy/Caddyfile.docker.example`：根路径 `reverse_proxy 127.0.0.1:8088`，保留 `/clash/*`。

```bash
caddy validate --config /etc/caddy/Caddyfile
systemctl reload caddy
```

### 检查

```bash
# 服务器
docker ps | grep portfolio
curl -sI http://127.0.0.1:8088/
curl -sI https://candyman.asia/
curl -sI https://candyman.asia/privacy.html
curl -sI https://candyman.asia/clash/ui/
```

### 资源限制

`docker-compose.yml` 已设 `mem_limit: 96m`，Nginx 静态站足够，不会拖垮 1.6G 机器。
