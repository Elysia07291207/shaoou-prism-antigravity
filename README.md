# ✦ ShaoOu Prism · 少偶霜月奇械 (v10.0 Collector's Edition)

> **9-Sheet Collector's Paper-Cut Pop-Up Book Composer, Sculpted Twin-Wing Dynamic Island (Live Voice Input, Windows SMTC Music & Workflow Timeline), Twilight-Purple Contrast Topbar, Gilded 4-Corner Opera Chat Output Cards, Modular Drag-and-Drop Plugin Sidebar (`官方市场 / 内置 / 民间插件`), Opt-In 4-State AI Memory Vault (`agy-soul` Compatible) & Self-Healing Workbench Suite for Google Antigravity Desktop.**
>
> 专为 **Google Antigravity 桌面端（Windows `v2.43.x+`）** 打造的「原神 · 少女哥伦比娅 × 木偶桑多涅」角色原生级光学美化与全能工作台套件（开放 `theme-pack.json` 皮肤包协议）。

![Version](https://img.shields.io/badge/version-10.0.0-ff8ec7)
![Antigravity](https://img.shields.io/badge/Antigravity-v2.43.x+-8fd9f7)
![License](https://img.shields.io/badge/license-MIT-dfc289)
![Tests](https://img.shields.io/badge/tests-18%2F18%20passing-4ade80)

<p align="center">
  <img src="docs/demo-preview.webp" alt="ShaoOu Prism v9.6 Live Motion Showcase" width="880" />
</p>

> 🎬 **完整 1080p 中文配音实机仿真宣传片**：可在右侧 **[Releases (`v9.6.0`)](https://github.com/Elysia07291207/shaoou-prism-antigravity/releases/tag/v9.6.0)** 直接下载观看，或运行 `npm run video` 在本地一键重渲染（全脱敏 1:1 实机布局 + 微软神经网络中文旁白 + 侧链闪避配乐）。

---

## 为什么选择 ShaoOu Prism？（独有创新点与优势）

相比通用的暗黑皮肤或简单贴图插件，**ShaoOu Prism v9.6** 从启动开屏、底层渲染稳定性、交互物理手感、自动化运维四个维度实现了全链路突破：

| 维度 | 普通桌面主题插件 | **ShaoOu Prism v9.6 旗舰版** |
| :--- | :--- | :--- |
| **原神大活动风开屏** | 单调默认灰标 | **原神大活动级「霜月奇械 · 少偶」实画 2.5D 开屏**：彻底去除默认图标，100% 现成画师 2K 原画 + 米哈游官方哥伦比娅/桑多涅立绘破框浮现、枫丹鎏金星盘圆环、60fps 飘落霜瓣与竖琴八音盒；支持 `ESC` 秒跳与调音台一键试播 |
| **顶部灵动岛 & 实时工作流时间轴** | 静态时钟 / 单行状态被新动作顶掉，不知 AI 在干啥 | **4 态真画师动画圆框（Muse 风格）** + **灵动岛下拉「本轮实时工作实况」**（只读解析本轮进度条、`update_steps` 步骤清单与**绝不顶掉历史**的累计动作时间轴及精确耗时；干活自动展开、干完自动收折、支持 `📌 常驻` 与随时点击复盘）+ 后台多会话实况雷达 |
| **模型与思考切换** | 切换一次关一次菜单，频闪 | **零闪烁「星盘双轮盘」**：上轮暂存模型零闪烁 + `✓ 应用`，下轮原子提交 `(模型+推理档位)`，切至 **极高 (ULTRA)** 触发整张菜单鎏金星辉超频变身 |
| **壁纸画质与色彩** | 静态低清图，全局死黑糊化 | **原生 2K/4K 严格纯度原画每日自动轮换** + **动态环境取色联动（Dynamic Ambient Chroma）** + 一键收藏至本地 / **Steam Wallpaper Engine** |
| **输入框与导览** | 原生单调框 | **流光棱镜胶囊输入框** + **活体双人 Q 版桌宠 & 智能 ABC 快捷回复卡** + **锚定式 3D 霜月炼金上下文试管（含 KV Cache 5 分钟保鲜倒计时）** + **右侧交互式对话导览滑轨（Minimap）** |
| **通知与后台提醒** | 窗口失焦只有一声“叮”，不知谁完成 | **「霜月星讯」双层通知中心**：窗口失焦/最小化自动弹出 **Windows 系统级通知栏弹窗**（任务完成 / 等待批准 / 后台会话完成），点击自动唤起窗口并秒切该会话；内置铃铛历史面板 + 玻璃浮窗卡片 + 任务栏标题态同步 + 免打扰 (DND) |
| **声学与代码浮空解说** | 静音交互、长代码难读 | **「少偶双席 · 代码浮空解说台」**（点击 `✦ 少偶解说`，左右两侧浮现少女讲述用处与效果、木偶点评工程优点，纯粹屏幕浮层**零改动原文件**）+ **零体积 Web Audio 声学反馈** + **代码折叠/复制条** + **思考耗时胶囊** |
| **永久记忆与插件兼容** | 切会话失忆，或与 `agy-soul` 等角色/记忆插件冲突打架 | **独立永久记忆库 (`~/.gemini/antigravity/shaoou-memory`) + 4 态 AI 生命周期引擎（默认关闭、按需开启）**：在「少偶调音台」与工作台均设独立总开关，**原生兼容 `agy-soul` 等外置角色/记忆插件**（关闭时彻底清空对应 Rules 注入、休眠后台扫描、自动隐藏输入框冗余胶囊，仅保留独立 Qoder 工程规范 Rules） |
| **开放扩展生态** | 写死单角色，别人难以复用 | 保持「少偶」为默认旗舰，开放标准 **`theme-pack.json` 角色皮肤包协议**（`npm run pack:export` / `pack:import` 或调音台一键热导入），任何推都能零代码套用全套引擎 |
| **抗更新与工程质量** | 官方一更新主题就废、甚至白屏 | **无感自动自愈守护（`ShaoOuAutoHeal`）** + 跨版本汉化降级防白屏 + 完整 **`doctor` 体检 CLI** 与 **`npm test` 自动化验证** |

---

## 系统架构（Modular Self-Healing Architecture）

```mermaid
flowchart LR
  CLI["scripts/cli.js (doctor / build / install / restore / refresh)"] --> BUILD["scripts/build-asar.js (Adaptive ASAR Builder + Syntax Gate)"]
  HEAL["scripts/auto-heal-watcher.ps1 (15-min Zero-CPU Guardian)"] --> BUILD
  BUILD --> ASAR["Antigravity resources/app.asar"]
  ASAR --> MAIN["patch/fatuiTheme.js + fatuiWorkbenchMain.js + fatuiSplash.js (Main IPC & Cold-Boot Prelude)"]
  ASAR --> PRE["patch/fatuiCinemaSplash.js + fatuiPreload.js (Genshin 2.5D Splash + Zero-Flicker Optical CSS)"]
  ASAR --> WB["patch/fatuiWorkbench.js (Real-Artist Muse Island + Dual-Wheel Astrolabe + Workbench)"]
  PY["scripts/daily-wallpaper-refresh.py (Strict-Purity 2K Danbooru Pipeline)"] --> MAIN
```

---

## 快速开始 (Quick Start)

### 方式一：一键脚本（推荐 Windows 用户）
1. 克隆或下载本仓库。
2. 双击 **`一键安装_汉化与双席主题.bat`**（自动备份原版 `app.asar.bak`、语法校验、构建并重启 Antigravity）。
3. 随时想还原官方纯净版？双击 **`一键还原官方原版.bat`** 即可秒还原。

### 方式二：开发者 CLI（零外部依赖，适合 GitHub 贡献者）

```bash
# 1. 运行全链路环境与资源体检
npm run doctor

# 2. 运行自动化发布校验测试（语法 / 零硬编码泄露 / WebP 完整性 / Manifest）
npm test

# 3. 构建适配当前本机 Antigravity 版本的补丁（加 :pure 跳过可选汉化层）
npm run build
# 或纯主题模式：npm run build:pure

# 4. 部署到本机 Antigravity 并自动重启
npm run install:theme

# 5. 手动拉取 5 张全新 2K 严格纯度少偶画师原画
npm run refresh

# 6. 一键还原官方原版
npm run restore
```

---

## 自动更新自愈机制 (`ShaoOuAutoHeal`)

Antigravity 频繁推送小版本更新（如 `2.43.0 → 2.43.1`），官方更新器会覆盖 `resources/app.asar`。
本项目的 [auto-heal-watcher.ps1](scripts/auto-heal-watcher.ps1) 提供**零打扰自愈**：
- 正常运行时健康检查耗时 `< 30ms`，零常驻 CPU 占用；
- 检测到新版本覆盖后，自动在后台为新版本预编译补丁并执行 `node --check` 防白屏门禁；
- **绝不打断你正在进行的对话**，在你下次关闭 Antigravity 或重新登录系统时 1 秒内无感落盘；
- 若未来大版本导致外部汉化钩子变动，构建器自动降级为纯少偶主题模式继续生效。

---

## 常用快捷键

| 快捷键 | 功能 |
| :--- | :--- |
| `Ctrl + Shift + M` | 一键切换 **专注护眼模式**（压低壁纸干扰、收起非必要特效） |
| 右下角 `✦ 少偶` 按钮 | 打开 3 标签 **霜月调音台**（光效模式 / 2K 画廊 / 动态视频 / 一键收藏 WE / 组件开关） |
| 左侧栏工作台入口 | 打开嵌入式 **少偶工作台**（工作区文件树 / 人格记忆任务 / Git 审查 / 仓库 Wiki） |

---

## 版权声明与致谢

- 角色与画师素材版权说明及开源致谢见 [NOTICE.md](NOTICE.md)。
- 源代码采用 [MIT License](LICENSE) 开源。
