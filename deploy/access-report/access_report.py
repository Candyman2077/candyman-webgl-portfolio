#!/usr/bin/env python3
"""Parse Caddy JSON access log and email visitor summary.

Desired row style:
  IP | 来自哪里 | 设备 | 何时访问 | 真人/爬虫/扫描 | 看了什么
"""

from __future__ import annotations

import collections
import json
import os
import smtplib
import ssl
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from pathlib import Path

CST = timezone(timedelta(hours=8))
GEO_CACHE: dict[str, str] = {}


def env(name: str, default: str = "") -> str:
    return os.environ.get(name, default).strip()


def load_dotenv(path: str) -> None:
    p = Path(path)
    if not p.is_file():
        return
    for line in p.read_text(encoding="utf-8", errors="replace").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def get_ip(o: dict) -> str:
    req = o.get("request") or {}
    for k in ("client_ip", "remote_ip", "remote_addr"):
        if req.get(k):
            return str(req[k])
        if o.get(k):
            return str(o[k])
    return "?"


def get_uri(o: dict) -> str:
    req = o.get("request") or {}
    return (req.get("uri") or "?").split("?", 1)[0]


def get_ua(o: dict) -> str:
    req = o.get("request") or {}
    hdrs = req.get("headers") or {}
    for k, v in hdrs.items():
        if k.lower() == "user-agent":
            return (v[0] if isinstance(v, list) else str(v))[:140]
    return ""


def get_ts(o: dict):
    ts = o.get("ts")
    if isinstance(ts, (int, float)):
        return datetime.fromtimestamp(ts, tz=timezone.utc).astimezone(CST)
    return None


def parse_device(ua: str) -> str:
    """Rough device/OS/browser from User-Agent (no extra deps)."""
    if not ua:
        return "未知设备"
    u = ua
    ul = ua.lower()

    # bots first
    if "googlebot" in ul:
        return "Google 爬虫"
    if "bingbot" in ul:
        return "Bing 爬虫"
    if "applebot" in ul or ("apple" in ul and "bot" in ul):
        return "Apple 爬虫"
    if "baiduspider" in ul:
        return "百度爬虫"
    if "bytespider" in ul:
        return "字节爬虫"
    if "headlesschrome" in ul:
        return "无头 Chrome（自动化）"
    if any(x in ul for x in ("scanner", "pathscan", "zgrab", "masscan")):
        return "扫描工具"

    # device class
    if "ipad" in ul:
        device = "iPad"
    elif "iphone" in ul:
        device = "iPhone"
    elif "android" in ul and ("mobile" in ul or "wv)" in ul):
        device = "Android 手机"
    elif "android" in ul:
        device = "Android 平板/设备"
    elif "windows" in ul:
        device = "Windows 电脑"
    elif "mac os x" in ul or "macintosh" in ul:
        device = "Mac"
    elif "linux" in ul:
        device = "Linux 电脑"
    else:
        device = "其他设备"

    # OS detail (short)
    os_name = ""
    if "iphone os" in ul or "cpu os" in ul:
        # iPhone OS 17_5 / CPU OS 18_5_0
        import re

        m = re.search(r"(?:iphone os|cpu os)\s*([\d_]+)", ul)
        if m:
            os_name = "iOS " + m.group(1).replace("_", ".")
    elif "android" in ul:
        import re

        m = re.search(r"android\s([\d.]+)", ul)
        os_name = "Android " + (m.group(1) if m else "")
    elif "windows nt 10" in ul:
        os_name = "Windows 10/11"
    elif "windows nt 6.3" in ul:
        os_name = "Windows 8.1"
    elif "windows nt 6.1" in ul:
        os_name = "Windows 7"
    elif "mac os x" in ul:
        import re

        m = re.search(r"mac os x\s([\d_]+)", ul)
        os_name = "macOS " + (m.group(1).replace("_", ".") if m else "")

    # browser
    browser = ""
    if "edg/" in ul or "edga/" in ul:
        browser = "Edge"
    elif "micromessenger" in ul:
        browser = "微信内置浏览器"
    elif "crios/" in ul:
        browser = "Chrome(iOS)"
    elif "fxios/" in ul:
        browser = "Firefox(iOS)"
    elif "chrome/" in ul and "edg" not in ul:
        browser = "Chrome"
    elif "firefox/" in ul:
        browser = "Firefox"
    elif "safari/" in ul and "chrome" not in ul:
        browser = "Safari"
    elif "msie" in ul or "trident/" in ul:
        browser = "IE"

    parts = [device]
    if os_name:
        parts.append(os_name.strip())
    if browser:
        parts.append(browser)
    return " · ".join(parts)


def classify(paths: str, ua: str) -> str:
    ual = (ua or "").lower()
    if any(
        x in ual
        for x in (
            "googlebot",
            "bingbot",
            "applebot",
            "baiduspider",
            "yandex",
            "bytespider",
            "semrush",
            "ahrefs",
            "dotbot",
            "petalbot",
            "duckduckbot",
        )
    ):
        return "爬虫"
    if any(x in ual for x in ("scanner", "pathscan", "nikto", "sqlmap", "masscan", "zgrab")):
        return "扫描"
    if any(x in ual for x in ("bot", "crawl", "slurp", "spider", "httpclient", "python-requests", "curl/", "wget")):
        # generic bots
        if "headlesschrome" in ual:
            return "自动化"
        return "爬虫"
    if "headlesschrome" in ual:
        return "自动化"
    if any(
        x in paths
        for x in (
            ".env",
            "wp-admin",
            "wp-includes",
            "xmlrpc",
            ".aws",
            ".php",
            "WEB-INF",
            "wlwmanifest",
            "phpmyadmin",
            "actuator",
        )
    ):
        return "扫描"
    return "真人"


def lookup_geo(ip: str) -> str:
    if not ip or ip == "?" or ip.startswith("127.") or ip.startswith("10.") or ip.startswith("192.168."):
        return "本机/内网"
    if ip in GEO_CACHE:
        return GEO_CACHE[ip]
    # free API, no key; keep polite rate
    url = f"http://ip-api.com/json/{ip}?lang=zh-CN&fields=status,country,regionName,city,isp,message"
    try:
        with urllib.request.urlopen(url, timeout=6) as resp:
            data = json.loads(resp.read().decode("utf-8", "replace"))
        if data.get("status") == "success":
            parts = [data.get("country") or "", data.get("regionName") or "", data.get("city") or ""]
            place = " · ".join([p for p in parts if p])
            isp = data.get("isp") or ""
            text = place if place else "未知地区"
            if isp:
                text = f"{text}（{isp}）"
        else:
            text = f"查询失败: {data.get('message') or 'unknown'}"
    except Exception as exc:  # noqa: BLE001
        text = f"查询失败: {exc.__class__.__name__}"
    GEO_CACHE[ip] = text
    time.sleep(0.35)  # stay under free tier rate limit
    return text


def parse_logs(log_path: Path, since: datetime, until: datetime):
    by_ip = collections.defaultdict(
        lambda: {
            "count": 0,
            "first": None,
            "last": None,
            "paths": collections.Counter(),
            "uas": collections.Counter(),
            "page_hits": [],
        }
    )
    page_hits = []
    total = 0

    with log_path.open(encoding="utf-8", errors="replace") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                o = json.loads(line)
            except Exception:
                continue
            dt = get_ts(o)
            if not dt or dt < since or dt >= until:
                continue
            total += 1
            ip = get_ip(o)
            uri = get_uri(o)
            ua = get_ua(o)
            st = o.get("status", "")
            rec = by_ip[ip]
            rec["count"] += 1
            if rec["first"] is None or dt < rec["first"]:
                rec["first"] = dt
            if rec["last"] is None or dt > rec["last"]:
                rec["last"] = dt
            rec["paths"][uri] += 1
            if ua:
                rec["uas"][ua] += 1
            if uri in ("/", "/index.html", "/privacy.html", "/legal.html") or uri.startswith(
                "/project/"
            ):
                hit = (dt, ip, st, uri, ua)
                page_hits.append(hit)
                rec["page_hits"].append((dt, st, uri))

    return by_ip, page_hits, total


def build_report(by_ip, page_hits, total, since, until) -> str:
    rows = []
    for ip, rec in by_ip.items():
        paths = " ".join(rec["paths"].keys())
        ua = rec["uas"].most_common(1)[0][0] if rec["uas"] else ""
        kind = classify(paths, ua)
        rows.append((kind, ip, rec, ua))

    # Geo only for IPs that appear in page hits or top humans (limit API calls)
    interesting_ips = set()
    for kind, ip, rec, ua in rows:
        if kind == "真人" and rec["count"] >= 1:
            interesting_ips.add(ip)
    for _, ip, _, uri, _ in page_hits:
        interesting_ips.add(ip)

    # cap geo lookups
    interesting_list = sorted(interesting_ips)[:80]
    geo_map = {ip: lookup_geo(ip) for ip in interesting_list}

    def geo(ip: str) -> str:
        return geo_map.get(ip, "（未查询）")

    humans = [r for r in rows if r[0] == "真人"]
    bots = [r for r in rows if r[0] == "爬虫"]
    scans = [r for r in rows if r[0] == "扫描"]
    autos = [r for r in rows if r[0] == "自动化"]
    humans.sort(key=lambda x: x[2]["last"], reverse=True)
    page_hits.sort(key=lambda x: x[0])

    lines: list[str] = []
    lines.append("candyman.asia 访问报告")
    lines.append(
        "时段：%s  ~  %s（北京时间）"
        % (since.strftime("%Y-%m-%d %H:%M"), until.strftime("%Y-%m-%d %H:%M"))
    )
    lines.append(
        "总请求 %d | 不同IP %d | 真人 %d | 爬虫 %d | 扫描 %d | 自动化 %d"
        % (total, len(by_ip), len(humans), len(bots), len(scans), len(autos))
    )
    lines.append("")
    lines.append("格式：IP | 来自哪里 | 设备 | 何时访问 | 类型 | 看了什么")
    lines.append("=" * 72)

    lines.append("")
    lines.append("【一、疑似真人】")
    if not humans:
        lines.append("（本时段无明显真人访问）")
    for kind, ip, rec, ua in humans[:50]:
        first = rec["first"].strftime("%Y-%m-%d %H:%M:%S")
        last = rec["last"].strftime("%Y-%m-%d %H:%M:%S")
        when = first if first == last else f"{first} → {last}"
        top = "；".join("%s(%d)" % (p, n) for p, n in rec["paths"].most_common(6))
        device = parse_device(ua)
        lines.append(
            "%s | %s | %s | %s | %s | 共%d次；%s"
            % (ip, geo(ip), device, when, kind, rec["count"], top)
        )

    lines.append("")
    lines.append("【二、首页/项目页时间线】（时间顺序，最近 100 条）")
    lines.append("时间 | IP | 来自哪里 | 设备 | 类型 | 状态 | 路径")
    for dt, ip, st, uri, ua in page_hits[-100:]:
        paths = " ".join(by_ip[ip]["paths"].keys())
        uaa = by_ip[ip]["uas"].most_common(1)[0][0] if by_ip[ip]["uas"] else ua
        kind = classify(paths, uaa or "")
        device = parse_device(uaa or ua or "")
        lines.append(
            "%s | %s | %s | %s | %s | %s | %s"
            % (
                dt.strftime("%Y-%m-%d %H:%M:%S"),
                ip,
                geo(ip) if ip in geo_map else "（未查询）",
                device,
                kind,
                st,
                uri,
            )
        )

    lines.append("")
    lines.append("【三、项目详情页】")
    proj = collections.defaultdict(list)
    for dt, ip, st, uri, ua in page_hits:
        if uri.startswith("/project/"):
            proj[ip].append((dt, uri, ua))
    if not proj:
        lines.append("（无项目页访问）")
    else:
        for ip, rows in sorted(proj.items(), key=lambda x: x[1][0][0]):
            first = rows[0][0].strftime("%Y-%m-%d %H:%M:%S")
            last = rows[-1][0].strftime("%Y-%m-%d %H:%M:%S")
            pages = "、".join(sorted(set(u for _, u, _ in rows)))
            paths = " ".join(by_ip[ip]["paths"].keys())
            ua = by_ip[ip]["uas"].most_common(1)[0][0] if by_ip[ip]["uas"] else ""
            kind = classify(paths, ua)
            when = first if first == last else f"{first} → {last}"
            lines.append(
                "%s | %s | %s | %s | %s | %s | %d次"
                % (ip, geo(ip), parse_device(ua), when, kind, pages, len(rows))
            )

    lines.append("")
    lines.append("【四、爬虫 / 扫描摘要】（只列次数最多的）")
    noise = [r for r in rows if r[0] in ("爬虫", "扫描", "自动化")]
    noise.sort(key=lambda x: x[2]["count"], reverse=True)
    for kind, ip, rec, ua in noise[:15]:
        first = rec["first"].strftime("%m-%d %H:%M")
        last = rec["last"].strftime("%m-%d %H:%M")
        top = "；".join("%s(%d)" % (p, n) for p, n in rec["paths"].most_common(3))
        lines.append(
            "%s | %s | %s | %s→%s | %s | %d次；%s"
            % (
                ip,
                geo(ip) if ip in interesting_list else "（未细查）",
                parse_device(ua),
                first,
                last,
                kind,
                rec["count"],
                top,
            )
        )

    lines.append("")
    lines.append("说明：地区来自公开 GeoIP 库，可能有偏差；无法得知访客真实姓名。")
    return "\n".join(lines)


def send_mail(subject: str, body: str) -> None:
    host = env("SMTP_HOST")
    port = int(env("SMTP_PORT", "465") or "465")
    user = env("SMTP_USER")
    password = env("SMTP_PASS")
    mail_from = env("MAIL_FROM", user)
    mail_to = env("MAIL_TO", user)
    use_starttls = env("SMTP_STARTTLS", "0") in ("1", "true", "yes")

    if not host or not user or not password or not mail_to:
        raise SystemExit("Missing SMTP config")

    msg = MIMEMultipart()
    msg["From"] = mail_from
    msg["To"] = mail_to
    msg["Subject"] = subject
    msg.attach(MIMEText(body, "plain", "utf-8"))

    if use_starttls:
        with smtplib.SMTP(host, port, timeout=45) as s:
            s.ehlo()
            s.starttls(context=ssl.create_default_context())
            s.login(user, password)
            s.sendmail(mail_from, [x.strip() for x in mail_to.split(",")], msg.as_string())
    else:
        with smtplib.SMTP_SSL(host, port, context=ssl.create_default_context(), timeout=45) as s:
            s.login(user, password)
            s.sendmail(mail_from, [x.strip() for x in mail_to.split(",")], msg.as_string())


def main() -> int:
    load_dotenv("/etc/portfolio-access-report.env")
    load_dotenv(str(Path(__file__).resolve().parent / "access-report.env"))

    log_path = Path(env("CADDY_LOG", "/var/log/caddy/candyman.asia.log"))
    if not log_path.is_file():
        print("log not found:", log_path, file=sys.stderr)
        return 1

    now = datetime.now(CST)
    days = int(env("REPORT_DAYS", "1") or "1")
    until = now.replace(hour=0, minute=0, second=0, microsecond=0)
    if env("REPORT_MODE", "daily") == "rolling":
        until = now
        since = now - timedelta(days=days)
    else:
        since = until - timedelta(days=days)

    by_ip, page_hits, total = parse_logs(log_path, since, until)
    body = build_report(by_ip, page_hits, total, since, until)

    subject = env(
        "MAIL_SUBJECT",
        "【candyman.asia】访问报告 %s" % since.strftime("%Y-%m-%d"),
    )

    if env("DRY_RUN", "0") in ("1", "true", "yes"):
        print(body)
        return 0

    send_mail(subject, body)
    print("mail sent to", env("MAIL_TO"))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
