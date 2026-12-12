import type { ProjectContent } from "../../types";

export default {
  title: "EMO · 对象售后",
  theme: "light",
  tags: ["next", "react", "go", "postgresql", "sse", "docker"],
  videoBorder: false,
  live: "/emo/",
  liveLabel: "打开应用",
  source: "#workflow",
  sourceLabel: "产品流程",
  sourceExternal: false,
  description:
    "一款面向亲密关系沟通的<strong>移动端优先陪伴应用</strong>。用户可以与 Agent 持续谈心，保留各自独立的会话和长期记忆；当事实与诉求足够明确时，系统才建议生成一封沟通邮件草稿，用户预览、修改并主动确认后才会发送。<br/><br/><strong>🟢 已上线</strong> · 支持公开注册、邮箱验证、情侣邀请绑定，以及按用户画像适配的陪伴人格。",
  components: [
    {
      type: "list",
      props: {
        id: "workflow",
        title: "产品流程",
        size: "md",
        items: [
          "注册并完成邮箱验证后，用户可开始独立的持续谈心；情侣双方通过邀请建立关系，但聊天、会话与长期记忆始终按账号隔离。",
          "聊天 Agent 先理解情绪、事实和诉求。只有信息足够时才会自然提出是否需要沟通协助，不将发信作为默认结果。",
          "独立邮件 Agent 仅生成可编辑草稿；邮件只有经过用户最终确认才会进入发送队列。",
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "实现重点",
        size: "md",
        items: [
          "Next.js 静态导出前端以 <code>/emo</code> 为 base path；Go API 仅监听服务器回环地址，由 Caddy 反向代理。",
          "PostgreSQL 保存私有会话、消息、长期记忆与邮件草稿；业务删除使用 <code>deleted_at</code> 软删除，避免情侣双方读取对方数据。",
          "用户画像包含性别、MBTI 与出生年月，用于选择陪伴人格与沟通文案；各人格规则均禁止劝分、羞辱、诊断或虚构事实。",
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "安全边界",
        size: "md",
        items: [
          "注册验证和密码重设令牌只经邮件发送，生产 API 不回传直达链接。",
          "模型不能直接发送邮件；邮件发送需由用户在界面中再次确认。",
          "生产环境变量存放在权限受限的服务器文件中，不写入仓库、日志或前端构建产物。",
        ],
      },
    },
  ],
} as const satisfies ProjectContent;
