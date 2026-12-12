import type { ProjectContent } from "../../types";

export default {
  title: "电子钻戒",
  theme: "light",
  tags: ["three", "javascript", "html", "css"],
  videoBorder: false,
  live: "/ring/",
  liveLabel: "打开 3D 展示",
  source: "#craft",
  sourceLabel: "实现概览",
  sourceExternal: false,
  description:
    "一个在浏览器中欣赏和切换钻戒设计的 <strong>Three.js 3D 展示实验</strong>。七款戒指由 Blender 制作并导出为 GLB，在网页中实现旋转、缩放、镜头运转，以及暖金、铂银和玫瑰金三种金属外观。<br/><br/><strong>🟢 可在线体验</strong> · 当前是本地模型与实时材质的展示原型，不包含账号、刻字、留言或礼物链接等服务端功能。",
  components: [
    {
      type: "list",
      props: {
        id: "craft",
        title: "模型与交互",
        size: "md",
        items: [
          "七款独立 GLB 戒指模型按需加载，涵盖六爪、椭圆微镶、祖母绿三石、花冠、花瓣密镶、四叶心钻与心形六爪等设计。",
          "支持拖动旋转、滚轮或双指缩放、键盘观察、默认视角重置和每款戒指的戒臂细节视角。",
          "在用户没有手动选择时，参考款会保留各自的推荐金属外观；手动换色后在换款时保持选择。",
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "实时渲染",
        size: "md",
        items: [
          "Blender 用于建模与 GLB 导出，浏览器端通过 Three.js 处理相机、光照、环境反射和交互。",
          "钻石材质结合实时透射、色散和网格求交近似，在保持网页可运行的前提下强化切面闪烁。",
          "检测到系统减少动态效果偏好时，自动关闭入场运镜与浮动动画。",
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "部署边界",
        size: "md",
        items: [
          "纯静态 Vite 站点，通过现有 Caddy 在 <code>/ring/</code> 提供；不新增端口、容器或后端服务。",
          "模型、JavaScript 和样式均从本站静态目录加载；当前版本不收集用户资料，也不会写入服务器数据库。",
        ],
      },
    },
  ],
} as const satisfies ProjectContent;
