import type { ProjectContent } from "../../types";

/**
 * 符号社 Symbol Society
 * 已上线 App Store；详情不放内部截图，以商店页与贡献说明为主。
 */
export default {
  title: "符号社",
  theme: "light",
  tags: ["go", "sse", "redis", "postgresql", "rag"],
  videoBorder: false,
  live: "https://apps.apple.com/cn/app/%E7%AC%A6%E5%8F%B7%E7%A4%BE/id6760689200",
  liveLabel: "App Store 查看",
  source: "#contributions",
  sourceLabel: "我的贡献",
  sourceExternal: false,
  description:
    "符号社是一款<strong>已上线 App Store</strong> 的 AI 萌物陪伴应用，通过具有不同性格和世界观设定的 AI 角色，为用户提供长期对话、情绪陪伴、任务剧情与角色养成体验。<br/><br/>我在上海凹酷凹酷智能科技有限责任公司实习期间，参与其 <strong>Agent 后端</strong> 能力建设，主要负责长期记忆回溯、长对话上下文压缩以及知识库 RAG 链路开发与性能优化。<br/><br/>产品页：<a class=\"appstore-link\" href=\"https://apps.apple.com/cn/app/%E7%AC%A6%E5%8F%B7%E7%A4%BE/id6760689200\" target=\"_blank\" rel=\"noreferrer\">App Store · 符号社 ↗</a><br/><br/><em>该项目为公司商业产品，源码及内部管理系统不公开。页面展示内容来自公开产品信息，技术架构和业务数据已进行脱敏处理。</em>",
  components: [
    {
      type: "text",
      props: {
        title: "项目概述",
        text: "符号社是一款面向年轻用户的 AI 角色陪伴产品。用户可以选择不同的魔法萌物进行对话和互动，通过完成角色任务解锁剧情内容，并体验角色收集、养成、社区交流以及实体毛绒玩具联动。产品目前已经正式上线苹果 App Store。<br/><br/>为了让 AI 角色能够记住用户过去的经历、偏好和对话内容，后端构建了长期记忆、上下文压缩、知识库检索和工具调用等 Agent 能力。",
      },
    },
    {
      type: "list",
      props: {
        title: "成果数据",
        size: "md",
        items: [
          "<strong>30～60s → 8～12s</strong>：记忆回溯链路耗时优化",
          "<strong>Long-term Memory</strong>：支持长期对话记忆检索与原始消息回放",
          "<strong>Agentic RAG</strong>：完成文档处理、向量检索与 Agent 知识引用链路",
        ],
      },
    },
    {
      type: "list",
      props: {
        id: "contributions",
        title: "我的职责",
        size: "md",
        items: [
          "<strong>Agent 长期记忆回溯</strong>：将双 LLM 串行流程改为主 Agent 按需调用 <code>search_memory</code>，由 Recall 子 Agent 统一完成记忆检索、文档读取与消息回放，回溯耗时由 <strong>30～60 秒</strong> 降至 <strong>8～12 秒</strong>。",
          "<strong>长对话上下文压缩</strong>：实现 Compact 能力，将较早对话异步折叠为紧凑上下文，并结合历史摘要、近期消息、长期记忆与工具调用约束，降低延迟、成本与质量波动。",
          "<strong>Agent 知识库 RAG</strong>：参与 PostgreSQL + pgvector 链路建设（解析 → 分块 → Embedding → 向量写入 → 检索 → 知识引用），使角色可按需引用运营知识与设定。",
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "技术关键词",
        size: "md",
        items: [
          "Go · AI Agent · Long-term Memory · Agentic RAG · PostgreSQL · pgvector · SSE · Tool Calling · Redis",
        ],
      },
    },
  ],
} as const satisfies ProjectContent;
