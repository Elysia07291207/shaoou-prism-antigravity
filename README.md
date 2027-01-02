# ✦ ShaoOu Prism · 少偶霜月奇械

> 专为 **Google Antigravity 桌面端（Windows）** 打造的「原神 · 少女哥伦比娅 × 木偶桑多涅」主题与模块化轻工作台。

![Version](https://img.shields.io/badge/version-10.0.0-ff8ec7)
![Antigravity](https://img.shields.io/badge/Antigravity-v2.43.x+-8fd9f7)
![License](https://img.shields.io/badge/license-MIT-dfc289)
![Tests](https://img.shields.io/badge/tests-19%2F19%20passing-4ade80)

---

## 视觉预览

### 1. 九幕纸雕立体书输入框 & 鎏金对话画框
鼠标移动触发 9 层纸雕景深视差，内嵌实时走时的八瓣玫瑰窗表盘与晃动星辰摆锤；顶栏覆以浅紫暮雾遮罩，亮壁纸下所有图标与关闭叉叉依然清晰。

<p align="center">
  <img src="docs/preview-diorama.webp" alt="9-Sheet Paper-Cut Pop-Up Book Composer" width="840" />
</p>

### 2. 双翼灵动岛（推演时间轴 · 语音声波 · 实时放歌）
保留画师圆框动图，自动感应微信/搜狗/系统语音输入声波与 Windows 原生媒体放歌（网易云 / QQ 音乐 / Spotify / B 站等），点击展开不顶掉历史的实时步骤轨。

<p align="center">
  <img src="docs/preview-island.webp" alt="Twin-Wing Dynamic Island" width="760" />
</p>

### 3. 可拆装侧边栏（拖拽排序 · 五钻折叠区 · 插件溯源）
自动区分 `内置` / `官方市场` / `民间插件`。支持长按拖拽排序、拖入发光三角折叠（最多显示 5 颗菱形并附数量备注）、右键一键拆离任何不需要的模块（如让位给 `agy-soul` 时直接拆掉「角色与记忆」）。

<p align="center">
  <img src="docs/preview-sidebar.webp" alt="Modular Drag-and-Drop Sidebar" width="300" />
</p>

---

## 核心实用功能（只留好用的）

- **霜月额度仪 & 魔药上下文试管**：输入框工具栏直显当前上下文水位、**5 小时滚动额度**与**每周额度**剩余比例及重置倒计时，支持一键同步官方用量并在发生提前重置时自动提醒；内置一键 `/compact` 压缩。
- **双轮星盘切换器 & 代码浮空解说**：零闪烁切换模型与思考档位；长代码块支持折叠复制与双席浮空解说（不改动原文件）。
- **外置插件零冲突**：内置记忆与角色模式默认关闭，可自由拆离侧栏，与 `agy-soul` 等外置插件和平共处。
- **跨版本自动自愈**：Antigravity 更新覆盖后，后台守护脚本自动重新编译适配并防白屏。

---

## 3 步快速开始

1. 下载或克隆本仓库。
2. 双击 **`一键安装_汉化与双席主题.bat`**（自动备份原版、构建补丁并重启）。
3. 想恢复官方纯净版，随时双击 **`一键还原官方原版.bat`**。

<details>
<summary>开发者 CLI 命令 & 皮肤包协议</summary>

```bash
npm run doctor        # 环境与资源体检
npm test              # 运行 19 项自动化校验
npm run build         # 构建适配本机版本的补丁（npm run build:pure 为纯主题无汉化）
npm run install:theme # 安装并重启 Antigravity
npm run pack:export   # 导出可分享的 theme-pack.json 皮肤包
npm run restore       # 还原官方原版
```

</details>

---

## 致谢与许可

- MIT License，欢迎提 Issue 或分享你基于 `theme-pack.json` 制作的自定义角色皮肤包。
- 完整更新记录见 [CHANGELOG.md](CHANGELOG.md)。
