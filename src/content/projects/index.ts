import type { Locale } from "../../i18n/types";

/** 仅保留个人简历相关四个精选项目 */
export const projectIds = [
  "flotation",
  "logiflow",
  "IIkagen",
  "budgetmatch-sim",
  "crownlands",
  "digital-ring",
  "emo",
] as const;

function simplifyModules(glob: Record<string, any>) {
  const result: Record<string, any> = {};
  for (const [path, mod] of Object.entries(glob)) {
    const match = path.match(/\/([a-z0-9_-]+)\.ts$/i);
    if (match) result[match[1] as string] = mod;
  }
  return result;
}

export const projectModules = {
  de: simplifyModules(import.meta.glob("./de/*.ts", { eager: true })),
  en: simplifyModules(import.meta.glob("./en/*.ts", { eager: true })),
} as const satisfies Record<Locale, Record<string, any>>;
