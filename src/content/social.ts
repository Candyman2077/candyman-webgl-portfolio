export type SocialName = "mail" | "github" | "instagram" | "linkedin" | "x" | "wechat";

export type SocialItem = {
  url: string;
  name: SocialName;
  /** When true, click copies `url` (WeChat ID) instead of navigating */
  copy?: boolean;
  label?: string;
};

export const social: readonly SocialItem[] = [
  { url: "mailto:xcy2486851669@foxmail.com", name: "mail" },
  { url: "https://github.com/Candyman2077", name: "github" },
  { url: "https://x.com/Candyman1211414", name: "x" },
  { url: "xcydonk666", name: "wechat", copy: true, label: "微信" },
];
