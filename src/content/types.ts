import { projectIds } from "./projects/index";

import type { TagVariant } from "../components/tagVariants";
import type { ProjectComponent } from "../features/projects/types";

export type ProjectId = (typeof projectIds)[number];

export interface ProjectContent {
  title: string;
  theme: "light" | "dark";
  tags: TagVariant[];
  description?: string;
  videoBorder?: boolean;
  live?: string;
  /** Override default “在线预览” button label */
  liveLabel?: string;
  source?: string;
  /** Override default “源码” button label */
  sourceLabel?: string;
  /** When false, source is treated as same-page / internal path (default true) */
  sourceExternal?: boolean;
  components?: ProjectComponent[];
}

export interface SkillContent {
  name: string;
  bullets: string[];
}

export interface ProjectPreview {
  title: string;
  slug: string;
  thumbnail: string;
  description: string;
  /** Optional status badge on the project card, e.g. 开发中 */
  status?: string;
}
