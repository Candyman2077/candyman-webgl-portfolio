import type { ProjectContent } from "../../types";

export default {
  title: "旷野与王冠",
  theme: "dark",
  tags: ["three", "javascript", "html", "css"],
  videoBorder: false,
  live: "/crownlands/",
  liveLabel: "进入游戏",
  source: "#gameplay",
  sourceLabel: "玩法概览",
  sourceExternal: false,
  description:
    "一款受<strong>《骑马与砍杀：战团》</strong>启发的浏览器端 3D 战役地图与规则沙盒。玩家在缩略的卡拉迪亚式大陆上行军，和城镇、村庄、领主、商队与匪徒互动，逐步扩充自己的队伍。<br/><br/><strong>🟢 可在线游玩</strong> · 存档只保存在当前浏览器的本地存储中，不会上传到服务器；清除浏览器站点数据或更换设备后存档会丢失。<br/><br/><em>这是基于公开规则资料制作的独立缩略沙盒，不是《骑马与砍杀：战团》的复刻，也不包含原作资源。</em>",
  components: [
    {
      type: "text",
      props: {
        title: "项目定位",
        text: "将战役地图上的行军、部队经营、城镇交互与势力关系压缩进单个浏览器页面。重点不是复刻原作的实时战场，而是探索规则驱动的世界状态、地图交互和可持续推进的单人战役循环。",
      },
    },
    {
      type: "list",
      props: {
        id: "gameplay",
        title: "核心玩法",
        size: "md",
        items: [
          "<strong>3D 战役地图</strong>：点击地面行军，缩放与旋转观察地图；道路、河流、桥梁、城镇与据点均参与地图导航。",
          "<strong>队伍成长</strong>：招募、升级兵种、管理俘虏、补给与士气，并受部队规模、负重、坐骑和昼夜影响行军速度。",
          "<strong>世界互动</strong>：在城镇交易、募兵、投靠势力、接取委托；与商队、巡逻队、领主和匪徒发生接触。",
          "<strong>战役状态</strong>：自动战斗、外交变化、势力战争、村庄运输与经济事件共同推进世界。",
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "实现重点",
        size: "md",
        items: [
          "Three.js 构建地形、河流、道路、聚落与单位模型；采用射线检测处理地图点击与实体选择。",
          "使用路径搜索与桥梁通行约束，避免行军直接穿越河流和不可达区域。",
          "单文件 JavaScript 状态机管理角色、队伍、势力、任务、战斗和时间推进；通过浏览器本地存储恢复旅程。",
          "面向桌面和移动端适配控制面板、地图缩放与触屏交互。",
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "数据与运行方式",
        size: "md",
        items: [
          "纯静态部署：现有 portfolio 容器直接提供 <code>/crownlands/</code>，不新增端口、不增加后端服务。",
          "游戏状态通过 <code>localStorage</code> 写入访问者自己的浏览器；服务器不会保存玩家存档、账号或游戏过程。",
          "Three.js 固定为本站静态资源，避免首次加载依赖第三方 CDN。",
        ],
      },
    },
  ],
} as const satisfies ProjectContent;
