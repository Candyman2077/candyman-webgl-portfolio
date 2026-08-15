# 定时邮件：访问 IP / 时间报告

每天（默认可设为 09:00）解析 Caddy 日志，把「时间 + IP + 路径」摘要发到你的邮箱。

## 原理

```text
/var/log/caddy/candyman.asia.log
        ↓ python3 access_report.py
SMTP（QQ/Foxmail 等）
        ↓
你的邮箱
```

不依赖本机；脚本跑在服务器上，占用极低。

## 1. 准备邮箱 SMTP

以 **Foxmail / QQ 邮箱** 为例：

1. 邮箱设置 → 账户 → 开启 **SMTP**
2. 生成 **授权码**（不是登录密码）
3. 常用：
   - 主机：`smtp.qq.com`
   - 端口：`465`（SSL）
   - 用户：你的邮箱
   - 密码：授权码

`MAIL_TO` 填接收报告的邮箱，例如 `xcy2486851669@foxmail.com`。

## 2. 安装到服务器

在本机项目目录：

```bash
scp deploy/access-report/access_report.py root@47.121.130.215:/opt/portfolio/
scp deploy/access-report/portfolio-access-report.service root@47.121.130.215:/etc/systemd/system/
scp deploy/access-report/portfolio-access-report.timer root@47.121.130.215:/etc/systemd/system/
scp deploy/access-report/access-report.env.example root@47.121.130.215:/etc/portfolio-access-report.env
```

服务器上编辑配置（填授权码）：

```bash
nano /etc/portfolio-access-report.env
chmod 600 /etc/portfolio-access-report.env
```

确认时区（报告用北京时间）：

```bash
timedatectl set-timezone Asia/Shanghai   # 如需要
```

启用定时器：

```bash
systemctl daemon-reload
systemctl enable --now portfolio-access-report.timer
systemctl list-timers | grep portfolio
```

## 3. 手动试发一封

```bash
# 先看内容不发信
DRY_RUN=1 EnvironmentFile 方式：
set -a; source /etc/portfolio-access-report.env; set +a
DRY_RUN=1 python3 /opt/portfolio/access_report.py

# 真发
python3 /opt/portfolio/access_report.py
# 或
systemctl start portfolio-access-report.service
journalctl -u portfolio-access-report.service -n 20 --no-pager
```

## 4. 报告里有什么

- 时段总请求 / 不同 IP / 真人 vs 扫描 vs 爬虫粗分
- 疑似真人：每个 IP 的起止时间、次数、主要路径、UA
- 首页/项目页时间线
- 项目详情页访问汇总

## 5. 注意

- **不要**把 SMTP 授权码写进 git
- 日志只有 IP，没有姓名
- 若日志轮转，确保 `CADDY_LOG` 路径仍指向当前文件
