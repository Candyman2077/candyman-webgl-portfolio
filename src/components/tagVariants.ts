export type TagVariant =
  | "three"
  | "websockets"
  | "react"
  | "redis"
  | "gray"
  | "html"
  | "css"
  | "javascript"
  | "node"
  | "next"
  | "kubernetes"
  | "postgresql"
  | "ogl"
  | "glsl"
  | "python"
  | "opencv"
  | "java"
  | "spring"
  | "mysql"
  | "mongodb"
  | "neo4j"
  | "rabbitmq"
  | "elasticsearch"
  | "docker"
  | "go"
  | "sse"
  | "rag"
  | "gozero"
  | "grpc"
  | "mcp"
  | "eino";

export const tagLabels = {
  three: "Three.js",
  websockets: "WebSockets",
  react: "React",
  redis: "Redis",
  gray: "Gray",
  html: "HTML",
  css: "CSS",
  javascript: "JavaScript",
  node: "Node.js",
  next: "Next.js",
  kubernetes: "Kubernetes",
  postgresql: "PostgreSQL",
  ogl: "OGL.js",
  glsl: "GLSL",
  python: "Python",
  opencv: "OpenCV",
  java: "Java",
  spring: "Spring Cloud",
  mysql: "MySQL",
  mongodb: "MongoDB",
  neo4j: "Neo4j",
  rabbitmq: "RabbitMQ",
  elasticsearch: "Elasticsearch",
  docker: "Docker",
  go: "Go",
  sse: "SSE",
  rag: "Agentic RAG",
  gozero: "go-zero",
  grpc: "gRPC",
  mcp: "MCP",
  eino: "Eino ReAct",
} as const satisfies Record<TagVariant, string>;
