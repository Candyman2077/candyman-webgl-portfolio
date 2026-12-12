import thumbnailFlotation from "../../../assets/thumbnails/flotation.png";
import thumbnailLogiflow from "../../../assets/thumbnails/logiflow.png";
import thumbnailSymbolSociety from "../../../assets/thumbnails/symbol-society.jpg";
import thumbnailBudgetMatch from "../../../assets/thumbnails/budgetmatch-sim.svg";
import thumbnailCrownlands from "../../../assets/thumbnails/crownlands.svg";
import thumbnailDigitalRing from "../../../assets/thumbnails/digital-ring.png";
import thumbnailEmo from "../../../assets/thumbnails/emo.png";

import type { ProjectPreview } from "../../types";

export default [
  {
    title: "浮选泡沫视觉",
    slug: "flotation",
    thumbnail: thumbnailFlotation,
    description: "矿物浮选 · OpenCV 分割流水线",
  },
  {
    title: "LogiFlow",
    slug: "logiflow",
    thumbnail: thumbnailLogiflow,
    description: "微服务智慧物流 · 路径规划与可观测",
  },
  {
    title: "符号社",
    slug: "IIkagen",
    thumbnail: thumbnailSymbolSociety,
    description: "App Store 已上线 · AI 萌物陪伴与长期记忆 Agent",
  },
  {
    title: "BudgetMatch-Sim",
    slug: "budgetmatch-sim",
    thumbnail: thumbnailBudgetMatch,
    description:
      "基于 Go 微服务的智能购物组合推荐 Agent：在预算与商品数量约束下，调用商城工具生成个性化组合；负责 Eino ReAct、MCP 接入与规则降级。项目持续开发中。",
    status: "🟢 PUBLIC · 现已公开 · 🟡 IN DEVELOPMENT · 正在开发中",
  },
] as const satisfies ProjectPreview[];

export const vibePreviews = [
  {
    title: "旷野与王冠",
    slug: "crownlands",
    thumbnail: thumbnailCrownlands,
    description: "受《骑马与砍杀：战团》启发的 Three.js 3D 战役地图与规则沙盒。",
    status: "🟢 PLAYABLE · 浏览器本地存档",
  },
  {
    title: "电子钻戒",
    slug: "digital-ring",
    thumbnail: thumbnailDigitalRing,
    description: "Blender 建模的七款钻戒，以 Three.js 实时材质和交互呈现。",
    status: "🟢 LIVE · 3D RING COLLECTION",
  },
  {
    title: "EMO · 对象售后",
    slug: "emo",
    thumbnail: thumbnailEmo,
    description: "移动端优先的 AI 陪伴与亲密关系沟通应用。",
    status: "🟢 LIVE · PUBLIC REGISTRATION",
  },
] as const satisfies ProjectPreview[];
