# 🎬 Motion Director（AI 动效视频导演插件 & 工作流）

[![CI](https://github.com/wricke/motion-director/actions/workflows/ci.yml/badge.svg)](https://github.com/wricke/motion-director/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Remotion 4](https://img.shields.io/badge/Remotion-60fps%201080p-7c3aed)](https://www.remotion.dev/)
[![Zero Paid APIs](https://img.shields.io/badge/Cost-100%25%20本地免费-10b981)](#)

**100% 本地闭环的 AI 动效宣传片 & 短视频导演插件（一键兼容 Antigravity · Claude Code · Cursor）**

[English Documentation](./README.md)

装上这个插件后，你不需要懂剪辑软件或写代码——只需在聊天框里用大白话告诉 AI 你想拍什么（或给它一个项目目录 / 网页链接），AI 就会自动策划脚本、**用神经网络真人语音配音、生成字词级同步动态字幕、自动打开本地浏览器对真实网页做 Retina 高清截屏与 3D 推镜特写、合成带广播级“人声自动闪避（Auto-Ducking）”的踩点立体声电子配乐**，并在本机直接渲染出 **1080p 60fps `.mp4`** 高清成片！**全程 0 付费 API。**

---

## ✨ 四大核心能力

1. **🎥 九大 60fps 电影级物理动效分镜**（告别廉价 PPT 模板感）：
   - `hook-kinetic`：逐词弹簧动力学大字开场钩子
   - `pain-chaos`：倾斜痛点卡片堆叠 + 强力横扫击碎转场
   - `live-transform`：3D 透视 macOS 窗口「处理前 → 处理后」实时对比蜕变
   - `screenshot-showcase`：**真实网页 CDP 2x Retina 自动高清截屏**（支持自动点击按钮交互）+ 3D 镜头平滑推进特写与焦点标注框
   - `architecture-flow`：发光流光脉冲架构管线图（技术架构原理一秒讲清）
   - `trend-chart`：Catmull-Rom 平滑生长 SVG 数据趋势曲线 + 峰值徽章
   - `metric-shock`：震撼数据滚动对比条（如 `145 MB` vs `1.06 MB`、`38 TOPS` vs `85 TOPS`）
   - `bento-features`：毛玻璃 Bento 四宫格核心卖点矩阵
   - `cta-finale`：品牌徽标弹簧落版 + 终端打字机引导收尾
2. **🎙️ 真人神经网络配音 + 动态同步字幕（自动“以音定画”）**：
   - 内置 `msedge-tts` 五套中英高品质真人音色（`zh-tech-male` 科技男声、`zh-warm-female` 小红书亲切女声、`zh-news-male` 发布会沉稳播音腔及英文男女声）。
   - 自动提取 `WordBoundary` 字词级时间戳渲染底部毛玻璃同步字幕，并根据每段配音真实时长**自动延展分镜帧数**，绝不吞字抢拍。
3. **🎵 纯本地立体声 DSP 电音合成器 + 广播级人声自动压低（`synth-bgm.mjs`）**：
   - 纯 Node.js 实时生成 44.1kHz 16-bit 双声道无版权电子配乐（侧链呼吸感铺底和弦 + 低音鼓 + 乒乓延迟琶音 + **精确锁死在每个转场帧上的呼啸 Riser 与重低音撞击**）。
   - **Auto-Ducking**：旁白说话时背景音乐自动柔和压低 `-11 dB`，旁白停顿与转场瞬间音乐能量自动回升。
4. **📱 横竖屏自适应与四套去 AI 味主题**：
   - 一键切换 `16:9`（GitHub 首页 / B站 / 发布会）、`9:16`（小红书 / 抖音 / 视频号竖屏）、`1:1`；内置 `linear-dark`、`cyber-emerald`、`apple-light`（果味极简白底）、`warm-sunset` 四套设计系统。

---

## 🚀 小白两步上手安装

```bash
# 1. 克隆仓库并安装依赖
git clone https://github.com/wricke/motion-director.git
cd motion-director
npm install

# 2. 一键把插件安装进你的 Antigravity（并自动检测兼容 Claude Code / Cursor）
npm run install:plugin
```

### 安装后怎么用？（直接跟 AI 说大白话）

在 **Antigravity / Claude Code / Cursor** 中直接说：
- *“帮我给当前开源项目做一条 15 秒 1080p 60fps 的中文配音发布宣传片，展示架构流图和性能对比。”*
- *“做一条 9:16 竖屏白底小红书风短视频，主题是 iPhone 18 Pro Max 发布会速览，用亲切女声配音。”*
- *“自动截取 `https://wricke.github.io/purepaste/` 的线上界面，生成一条带 3D 放大特写的演示视频。”*

### 也可以直接在终端一键体验内置的 3 条完整样片

```bash
# 样片 1：16:9 开源软件高燃痛点对比发布片
npm run render:demo

# 样片 2：16:9 真实线上网页自动截屏 3D 特写 + 动态发光架构流图 + 增长趋势曲线
npm run render:arch

# 样片 3：9:16 竖屏果味白底小红书风数码短视频（配女声旁白 + 动态字幕）
npm run render:xhs

# 打开浏览器可视化时间轴工作台实时预览
npm run studio
```

---

## 📄 开源协议

[MIT](./LICENSE)
