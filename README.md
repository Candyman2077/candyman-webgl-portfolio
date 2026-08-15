<div align="center">

  <img src="./public/meta/og-image.webp" alt="Candyman WebGL Portfolio preview" width="100%" />

# Candyman WebGL Portfolio

**一个由角色、空间与滚动叙事驱动的沉浸式 WebGL 个人作品集。**

展示 Go 后端、AI Agent 与交互式产品项目，基于 Vue 3、TypeScript 和 Three.js 构建。

[在线体验](https://candyman.asia) · [项目展示](https://candyman.asia/#projects) · [联系作者](mailto:2486851669@qq.com)

![Vue](https://img.shields.io/badge/Vue_3-35495E?style=flat-square&logo=vuedotjs&logoColor=4FC08D)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-111111?style=flat-square&logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![License](https://img.shields.io/badge/license-personal_%26_educational-f59e0b?style=flat-square)

</div>

## 项目简介

这不是一张把 3D 场景放在背景里的传统简历页面。WebGL 世界是主要叙事界面：访客通过滚动在房间、实验室、项目与联系场景之间移动，HTML 只承担必要的内容和交互。

作品集内容聚焦于：

- Go 后端服务、工程化与性能优化
- AI Agent、长期记忆、上下文压缩与 RAG
- WebGL、实时渲染与滚动驱动的交互体验
- 已上线产品、工程项目与个人实验

## 体验亮点

- **连续 3D 世界**：角色、房间、设备和镜头共同承载页面叙事
- **滚动编排**：GSAP 与 Lenis 驱动场景状态、镜头和页面内容同步变化
- **多语言内容**：内置中文、英文和德文内容体系
- **沉浸式声音**：Howler 管理环境音乐、界面反馈和声音精灵
- **项目详情体验**：项目切换、视频、图集和技术说明保持在同一视觉系统中
- **完整部署链路**：提供 Docker、Nginx、Caddy 和访问报告示例

## 技术栈

| 领域 | 技术                       |
| ---- | -------------------------- |
| UI   | Vue 3、TypeScript、SCSS    |
| 3D   | Three.js、GLSL、GLTF       |
| 动效 | GSAP、ScrollTrigger、Lenis |
| 音频 | Howler、Audio Sprite       |
| 工程 | Vite、vue-tsc、Prettier    |
| 部署 | Docker、Nginx、Caddy       |

## 快速开始

需要 Node.js 22 或兼容的现代 LTS 版本。

```bash
git clone git@github.com:Candyman2077/candyman-webgl-portfolio.git
cd candyman-webgl-portfolio
npm ci
cp .env.example .env
npm run dev
```

开发服务器默认运行在 `http://localhost:5173`。

## 常用命令

| 命令                       | 说明                            |
| -------------------------- | ------------------------------- |
| `npm run dev`              | 启动开发服务器                  |
| `npm run typecheck`        | 执行 Vue 与 TypeScript 类型检查 |
| `npm run build`            | 类型检查并生成生产构建          |
| `npm run preview`          | 本地预览生产构建                |
| `npm run env:copy-example` | 创建本地 `.env`，不覆盖已有文件 |
| `npm run env:remove`       | 删除本地 `.env`                 |

## 项目结构

```text
src/
├── animations/       # 场景过渡、滚动区间和关键帧
├── assets/           # 模型、纹理、图片、视频和正式音频资源
├── components/       # 通用 Vue 组件
├── content/          # 项目与社交内容
├── features/         # 首页、项目页和声音功能
├── i18n/             # 多语言消息与翻译工具
├── three/            # Three.js 场景、对象、着色器与渲染逻辑
└── utils/            # 事件、资源、尺寸和数学工具

public/               # 字体、元信息、法律页面与简历
sounds/               # Audio Sprite 的原始声音和生成说明
deploy/               # Docker、Caddy、Nginx 与访问报告配置
```

## 资源与部署

项目所需模型、纹理、字体、音乐和图片都保存在仓库中，不依赖开发者机器上的绝对路径。

```bash
npm ci
npm run build
```

将 `dist/` 作为静态站点目录部署，并为 SPA 路由配置 `index.html` fallback。`public/privacy.html` 和 `public/legal.html` 等静态文件应保持直接访问。完整示例见 [`deploy/DEPLOY.md`](./deploy/DEPLOY.md)。

Docker 部署默认只将 Nginx 暴露到宿主机 `127.0.0.1:8088`，由 Caddy 或其他反向代理提供公网 HTTPS。

## 声音资源

根目录 `sounds/` 保存 Audio Sprite 的原始素材。生成目录 `sounds/*/output/` 不进入版本控制，正式使用的精灵文件位于 `src/assets/sounds/sprites/`。生成方式见 [`sounds/README.md`](./sounds/README.md)。

## Credits & Attribution

本项目基于 [David Heckhoff 的原始作品集](https://david-hckh.com) 重构与本地化，参考源码为 [davidhckh/portfolio-2025](https://github.com/davidhckh/portfolio-2025)。3D 场景、着色器和动效架构延续自原项目；个人文案、项目资料、部署方案及部分交互由许长勇调整和扩展。

原作者署名保留在源码、README 与公开页面中。背景音乐作者信息也保留在站点页脚。

## License

本项目继承原作品的许可条件，仅允许个人和教育用途。商业使用、转售或对项目大部分内容的再分发，需要事先取得原作者书面许可。完整条款见 [`LICENSE.md`](./LICENSE.md)。

---

<div align="center">
  Built by <a href="https://github.com/Candyman2077">CandyMan</a> · Original experience by <a href="https://david-hckh.com">David Heckhoff</a>
</div>
