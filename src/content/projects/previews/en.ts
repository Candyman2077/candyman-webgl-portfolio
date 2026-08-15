import thumbnailFlotation from "../../../assets/thumbnails/flotation.png";
import thumbnailLogiflow from "../../../assets/thumbnails/logiflow.png";
import thumbnailSymbolSociety from "../../../assets/thumbnails/symbol-society.jpg";
import thumbnailBudgetMatch from "../../../assets/thumbnails/budgetmatch-sim.svg";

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
    slug: "symbol-society",
    thumbnail: thumbnailSymbolSociety,
    description: "App Store 已上线 · AI 萌物陪伴与长期记忆 Agent",
  },
  {
    title: "BudgetMatch-Sim",
    slug: "budgetmatch-sim",
    thumbnail: thumbnailBudgetMatch,
    description:
      "基于 Go 微服务的智能购物组合推荐 Agent：在预算与商品数量约束下，调用商城工具生成个性化组合；负责 Eino ReAct、MCP 接入与规则降级。项目持续开发中。",
    status: "🟡 IN DEVELOPMENT · 正在开发中",
  },
] as const satisfies ProjectPreview[];
