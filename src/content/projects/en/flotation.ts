import flotation0 from "../../../assets/images/projects/flotation/flotation-0.jpg";
import flotation1 from "../../../assets/images/projects/flotation/flotation-1.jpg";
import flotation2 from "../../../assets/images/projects/flotation/flotation-2.jpg";
import flotation3 from "../../../assets/images/projects/flotation/flotation-3.jpg";
import flotation4 from "../../../assets/images/projects/flotation/flotation-4.jpg";
import flotation5 from "../../../assets/images/projects/flotation/flotation-5.jpg";
import flotation6 from "../../../assets/images/projects/flotation/flotation-6.jpg";
import flotation7 from "../../../assets/images/projects/flotation/flotation-7.jpg";
import flotation8 from "../../../assets/images/projects/flotation/flotation-8.png";
import flotation9 from "../../../assets/images/projects/flotation/flotation-9.png";

import type { ProjectContent } from "../../types";

/**
 * 矿物浮选泡沫状态识别 / 图像处理课题
 * 素材来自本地 PaoPao2 实验流程输出
 */
export default {
  title: "浮选泡沫视觉",
  theme: "light",
  tags: ["python", "opencv"],
  videoBorder: false,
  description:
    "面向矿物浮选场景的泡沫图像处理课题。浮选过程中，泡沫表面状态直接反映工况与回收效果，因此需要从现场图像中稳定地分割出泡沫区域与边缘。本项目基于 Python + OpenCV 搭建预处理、边缘增强、前景标记与分水岭分割流水线，提升识别稳定性与边缘精度，并控制单张图处理耗时。",
  components: [
    {
      type: "list",
      props: {
        title: "浮选泡沫边缘分割难在哪",
        size: "md",
        items: [
          "<strong>噪声大、对比度差</strong>：现场光照不均、反光与水雾干扰强，直接做阈值/分水岭容易把噪声当成边界。",
          "<strong>泡沫边缘粘连</strong>：相邻气泡边界模糊、相互挤压，常规边缘算子难以分清“一条边还是两颗泡”。",
          "<strong>尺度与形状变化大</strong>：泡沫大小、厚度随药剂与通气量变化，单一阈值很难兼顾大小泡沫。",
          "<strong>过分割 / 欠分割</strong>：常规分水岭对噪声敏感，易把一颗泡切碎，或把多颗泡糊成一片，后续状态识别不可用。",
          "<strong>工程时延要求</strong>：若作为在线监测一环，还需在可接受耗时内跑完（本方案单张约 800ms 量级）。",
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "本方案怎么应对",
        size: "md",
        items: [
          "先做 <strong>MSR / CLAHE / 双边滤波</strong> 压噪声、拉对比度，再进分水岭，而不是原图硬分。",
          "用 <strong>形态学 + 前景标记</strong> 约束分割种子，减轻过分割。",
          "结合 <strong>高斯拉普拉斯边缘合并</strong> 与大津二值化，补全粘连边界。",
          "完整链路：MSR → CLAHE → 双边滤波 → 形态学 → 前景标记 → 高斯拉普拉斯 → 大津二值化 → 分水岭。",
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "结果亮点",
        size: "md",
        items: [
          "噪点去除率提升约 <strong>45%</strong>，有效特征保留率约 <strong>92%</strong>",
          "边缘提取精度由约 <strong>78%</strong> 提升至约 <strong>91%</strong>",
          "单张图像处理耗时控制在约 <strong>800ms</strong> 内",
        ],
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: flotation0,
        alt: "原始泡沫图像",
        caption: "01 · 原始泡沫图像（噪声高、边缘粘连明显）",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: flotation1,
        alt: "MSR 增强",
        caption: "02 · MSR 光照增强",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: flotation2,
        alt: "CLAHE",
        caption: "03 · CLAHE 对比度受限自适应直方图均衡",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: flotation3,
        alt: "双边滤波平滑",
        caption: "04 · 双边滤波平滑气泡区域",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: flotation4,
        alt: "形态学处理",
        caption: "05 · 形态学操作",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: flotation5,
        alt: "前景标记",
        caption: "06 · 前景标记提取",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: flotation6,
        alt: "边缘合并",
        caption: "07 · 高斯拉普拉斯边缘合并",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: flotation7,
        alt: "二值化",
        caption: "08 · 大津法二值化",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: flotation8,
        alt: "本方案分水岭分割最终结果",
        caption: "09 · 本方案：预处理增强 + 分水岭分割最终结果",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: flotation9,
        alt: "常规分水岭分割算法结果",
        caption: "10 · 对比组：常规分水岭分割算法结果（未做针对性预处理增强）",
      },
    },
    {
      type: "list",
      props: {
        title: "对比说明",
        size: "md",
        items: [
          "<strong>对比组</strong>为常规分水岭分割算法的直接结果，易受噪声与边缘粘连影响，过分割 / 欠分割更明显。",
          "<strong>本方案</strong>在分水岭前串联 MSR、CLAHE、双边滤波、形态学与前景标记等步骤，边缘更完整、区域更稳定。",
        ],
      },
    },
    {
      type: "list",
      props: {
        title: "技术栈与职责",
        size: "md",
        items: [
          "Python + OpenCV：图像预处理、滤波、形态学与分水岭",
          "针对噪声高、边缘粘连问题调参与流程串联",
          "输出可复现的分步实验图，便于对比算法效果",
        ],
      },
    },
  ],
} as const satisfies ProjectContent;
