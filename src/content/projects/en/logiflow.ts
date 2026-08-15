import logiflow0 from "../../../assets/images/projects/logiflow/logiflow-0.png";
import logiflow1 from "../../../assets/images/projects/logiflow/logiflow-1.png";
import logiflow2 from "../../../assets/images/projects/logiflow/logiflow-2.png";
import logiflow3 from "../../../assets/images/projects/logiflow/logiflow-3.png";
import logiflow4 from "../../../assets/images/projects/logiflow/logiflow-4.png";
import logiflow5 from "../../../assets/images/projects/logiflow/logiflow-5.png";

import type { ProjectContent } from "../../types";

/**
 * LogiFlow 微服务智慧物流系统
 * 页面截图已脱敏，部分为演示数据；系统部署于企业内网，暂不提供公开演示。
 */
export default {
  title: "LogiFlow 微服务智慧物流系统",
  theme: "light",
  tags: ["java", "spring", "mysql", "redis", "neo4j", "mongodb", "rabbitmq", "elasticsearch", "docker"],
  videoBorder: false,
  description:
    "LogiFlow 是一套面向企业内部订单管理、运输调度与物流轨迹跟踪场景的智慧物流系统。<br/><br/>系统基于 Spring Cloud Alibaba 构建微服务架构，结合 MySQL、Redis、RabbitMQ、Neo4j、MongoDB 和 Elasticsearch，实现订单管理、路径规划、物流跟踪、异步消息通知与数据检索等能力。<br/><br/>我主要负责物流路线图谱、运输路径规划、分布式 ID 稳定性优化以及 RabbitMQ 消息异常排查。<br/><br/>在路径规划模块中，使用 Neo4j 构建物流网点与运输线路图数据库，并结合高德地图 API 完成候选路线计算，将跨区域路线规划耗时由约 5 秒降低至 800 毫秒，路径最优率提升约 35%。<br/><br/>同时优化 Leaf Segment 号段获取流程，使数据库短时不可用时，ID 服务仍可以依靠缓存号段继续稳定运行约 10–20 分钟。<br/><br/>针对 RabbitMQ 消息堆积和消费失败问题，从线程阻塞、下游调用超时、异常处理和订阅关系等方向进行排查，并补充消费超时和异常处理策略，提高消息链路稳定性。<br/><br/><em>该系统部署于企业内网，因涉及内部业务接口和数据，暂不提供公开在线演示。页面截图已进行脱敏处理，部分业务数据使用演示数据重构。</em>",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: logiflow0,
        alt: "物流运营数据总览",
        caption: "01 · 物流运营数据总览 — 汇总订单、运输状态、区域分布与异常预警，帮助运营人员快速掌握系统整体运行情况。",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: logiflow1,
        alt: "基于物流图谱的运输路径规划",
        caption: "02 · 基于物流图谱的运输路径规划 — 基于 Neo4j 构建网点与线路图谱，结合地图服务生成候选路线，并从里程、时效和成本等维度推荐。",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: logiflow2,
        alt: "物流轨迹与节点跟踪",
        caption: "03 · 物流轨迹与节点跟踪 — 以地图和时间轴展示运输过程中的关键节点、状态变化和预计到达时间。",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: logiflow3,
        alt: "订单与运单管理",
        caption: "04 · 订单与运单管理 — 支持按运单编号、运输状态、起止城市和创建时间查询，并统一管理订单状态与物流信息。",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: logiflow4,
        alt: "异步消息链路监控",
        caption: "05 · 异步消息链路监控 — 对订单同步、轨迹更新、消息通知等异步任务进行监控，辅助排查堆积、超时和死信异常。",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: logiflow5,
        alt: "LogiFlow 微服务技术架构",
        caption: "06 · LogiFlow 微服务技术架构 — 拆分订单、调度、路径规划与轨迹等服务，并结合多种数据库与中间件支撑不同业务场景。",
      },
    },
    {
      type: "list",
      props: {
        title: "个人职责与结果",
        size: "md",
        items: [
          "Neo4j 物流图谱 + 高德 API：跨区域规划耗时约 <strong>5s → 800ms</strong>，路径最优率提升约 <strong>35%</strong>",
          "Leaf Segment 号段缓存：DB 短时不可用时仍可连续发号约 <strong>10–20 分钟</strong>",
          "RabbitMQ 堆积与消费失败排查：定位线程阻塞、下游超时、异常吞掉与订阅异常，并补齐超时与异常策略",
        ],
      },
    },
  ],
} as const satisfies ProjectContent;
