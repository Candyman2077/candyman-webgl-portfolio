import type { ProjectContent } from "../../types";

/**
 * BudgetMatch-Sim
 * 预算约束下的智能购物组合推荐 Agent（现已公开，持续开发中）
 * GitHub: https://github.com/ACMYuechen/BudgetMatch-Sim
 */
export default {
  title: "BudgetMatch-Sim",
  theme: "dark",
  tags: ["go", "gozero", "eino", "mcp", "grpc", "postgresql", "redis", "docker"],
  videoBorder: false,
  live: "http://51.79.164.39:8080/",
  liveLabel: "在线体验（临时地址）",
  source: "#architecture",
  sourceLabel: "View Architecture",
  sourceExternal: false,
  description:
    "预算约束下的智能购物组合推荐 Agent。<br/><br/>基于 Go 微服务架构开发的智能购物组合推荐系统。在用户给定预算、购物需求和商品数量限制后，由 Agent 调用商城工具获取候选商品，并结合规则与策略引擎，生成满足严格预算约束的个性化商品组合方案。<br/><br/>我主要负责 Agent 模块的设计与开发，包括 Eino ReAct Agent 编排、MCP 工具接入、推荐策略执行以及规则降级机制。<br/><br/><strong>🟢 项目状态：现已公开，仍在开发中</strong> — 当前已完成基础微服务架构、Agent RPC 服务、Eino ReAct 编排、MCP 工具接入及规则降级框架；推荐策略、商品数据与前端交互仍在持续迭代。<br/><br/><strong>在线体验：</strong><a href=\"http://51.79.164.39:8080/\" target=\"_blank\" rel=\"noreferrer\">http://51.79.164.39:8080/ ↗</a>（项目已上线；域名尚未备案，当前使用临时 IP 地址访问）。<br/><br/><em>GitHub：<a href=\"https://github.com/ACMYuechen/BudgetMatch-Sim\" target=\"_blank\" rel=\"noreferrer\">ACMYuechen/BudgetMatch-Sim ↗</a> · Active Development。页面展示内容可能会随着项目开发进度更新。</em>",
  components: [
    {
      type: "text",
      props: {
        title: "项目背景",
        text: "传统电商推荐通常围绕单个商品进行排序，但在手机、电脑、摄影设备、数码配件等购物场景中，用户真正需要的往往不是某一个商品，而是一套满足预算和使用需求的完整组合。<br/><br/>例如，用户可能会提出：预算 5000 元购买手机，最多推荐 3 件商品，希望兼顾性能和续航。<br/><br/>BudgetMatch-Sim 将商品检索、预算计算、组合筛选和推荐解释封装为 Agent 工具，使模型不只是生成自然语言建议，而是能够基于真实商品数据执行推荐流程，输出满足预算限制的选配方案。",
      },
    },
    {
      type: "list",
      props: {
        title: "01 · 预算约束组合推荐",
        size: "md",
        items: [
          "接收用户的自然语言需求、预算上限和最大商品数量，并从商城服务获取候选商品。",
          "综合商品价格、用户预算、最大商品数量、类别搭配、使用场景与策略优先级。",
          "最终生成一套或多套<strong>不超过预算</strong>的商品组合，而不是只返回单一商品。",
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "02 · ReAct Agent 工具编排",
        size: "md",
        items: [
          "基于 CloudWeGo Eino 的 ReAct 模式实现推荐 Agent。",
          "流程：分析需求 → 判断工具 → 查询候选商品 → 获取价格属性 → 执行预算与组合策略 → 检查结果 → 生成推荐理由。",
          "将商品信息与预算计算交给后端工具处理，减少价格错误、商品不存在和超预算推荐。",
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "03 · MCP 工具接入",
        size: "md",
        items: [
          "通过 Model Context Protocol 接入商城查询、商品筛选和推荐策略等工具。",
          "Agent → tools/list 获取工具 → tools/call 调用业务工具 → 返回结构化结果。",
          "后续可在不改 Agent 核心逻辑的情况下扩展价格、库存、优惠与订单工具。",
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "04 · 规则推荐降级",
        size: "md",
        items: [
          "<strong>LLM 可用</strong>：Eino ReAct Agent 编排工具调用，输出个性化方案。",
          "<strong>LLM 未配置或失败</strong>：自动切换确定性规则推荐，保证基础能力可用。",
          "避免推荐接口完全依赖大模型，超时或异常时仍可返回满足预算的基础结果。",
        ],
      },
    },
    {
      type: "list",
      props: {
        id: "contributions",
        title: "我的职责 · Agent 服务设计与开发",
        size: "md",
        items: [
          "将推荐能力设计为独立 <code>agent-rpc</code> 微服务，通过 gRPC 与 App API、商城服务通信。",
          "基于 Eino ReAct 构建推荐 Agent，设计系统提示词与工具调用流程。",
          "通过 MCP 接入商品查询及推荐策略工具。",
          "将自然语言需求转换为预算、数量和商品偏好等结构化条件。",
          "调用商城服务获取候选商品，编排规则与策略引擎生成组合。",
          "设计 LLM 异常时的确定性规则降级方案。",
          "将推荐结果封装为结构化响应并生成推荐理由。",
        ],
      },
    },
    {
      type: "list",
      props: {
        id: "architecture",
        title: "系统架构",
        size: "md",
        items: [
          "用户请求 → App REST API → gRPC → <strong>Agent RPC</strong>",
          "Agent RPC 内：Eino ReAct Agent · MCP Tools · 规则与策略引擎 · 降级推荐模块",
          "Agent RPC → Mall RPC → PostgreSQL / Redis",
          "完整项目采用 API Gateway 与 RPC 分层，包含认证、秒杀、商城、Agent 和支付等服务；etcd 注册，RocketMQ 处理异步业务。",
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "05 · 会话式推荐工作区",
        size: "md",
        items: [
          "推荐接口支持 <code>conversation_id</code> 与 <code>turn_id</code>，用户可以围绕同一购物目标连续追问，而不是每次从零开始。",
          "同步推荐与 SSE 流式推荐共享鉴权和会话语义；前端支持会话列表、轮次历史、刷新恢复与删除。",
          "重复提交同一 <code>turn_id</code> 会直接恢复已保存结果；如果请求内容被篡改，则返回冲突错误，避免重复调用模型。",
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "06 · 可靠性与并发边界",
        size: "md",
        items: [
          "推荐服务不接受客户端伪造的 <code>user_id</code>，统一从认证拦截器获取身份，并由 HTTP 网关与 SSE 入口共同执行登录校验。",
          "同一会话的执行与删除分别使用 PostgreSQL advisory lock、Redis 分布式锁和 InMemory 服务内锁，降低并发写入和历史恢复冲突。",
          "对系统提示、当前请求和历史上下文设置严格的近似 token 上限；超限时返回可修正的 400 错误，不让请求静默失控。",
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "07 · 可验证的工程实践",
        size: "md",
        items: [
          "仓库包含 App API、Admin API、RPC 服务、数据库迁移、Docker Compose 和接口文档，能够从基础设施启动到接口验收形成完整链路。",
          "Agent 相关单元测试、前端 TypeScript / ESLint / Vite production build 已纳入开发验证；PostgreSQL 集成测试支持通过 DSN 显式启用。",
          "项目最后一轮公开开发记录（2026-08-12）聚焦会话记忆、轮次幂等、错误传输和前端历史恢复，当前仍在持续迭代。",
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "技术栈",
        size: "md",
        items: [
          "Go 1.22+ · go-zero · gRPC · Protocol Buffers",
          "CloudWeGo Eino · ReAct Agent · Model Context Protocol",
          "PostgreSQL · Redis · etcd · RocketMQ · Docker Compose",
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "开发状态",
        size: "md",
        items: [
          "<strong>项目状态：现已公开，仍在开发中</strong>（非已上线 / 非生产环境）",
          "已完成：基础微服务架构、Agent RPC、Eino ReAct 编排、MCP 工具接入、规则降级框架",
          "迭代中：推荐策略、商品数据、前端交互",
          "在线体验：<a href=\"http://51.79.164.39:8080/\" target=\"_blank\" rel=\"noreferrer\">http://51.79.164.39:8080/ ↗</a>（域名尚未备案，当前使用临时 IP 地址）",
          "仓库：<a href=\"https://github.com/ACMYuechen/BudgetMatch-Sim\" target=\"_blank\" rel=\"noreferrer\">GitHub · ACMYuechen/BudgetMatch-Sim ↗</a> · Active Development",
        ],
      },
    },
  ],
} as const satisfies ProjectContent;
