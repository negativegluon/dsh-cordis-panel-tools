# Cordis Panel Tools（Cordis 面板工具）

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](LICENSE)
![DSH-Web](https://img.shields.io/badge/DSH-Web-5B4CF0?style=flat-square)
![Node.js](https://img.shields.io/badge/Node.js-%5E20%20%7C%20%3E%3D22-339933?style=flat-square&logo=nodedotjs&logoColor=white)

这是一个轻量的 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（`dsh`）**Web 端**插件，可将左下角悬浮的 **Cordis 调试面板**（插件清单和运行控制面板）变成一个可自由移动的窗口：

- **随意拖动**——抓住标题栏即可将面板移到不遮挡内容的位置。
- **一键复位**——点击 `↺` 或双击标题栏，恢复默认位置。
- **紧凑自适应**——宽度固定为 300px，高度随插件数量增长，最大为 `min(55vh, 460px)`。

> [English](README.md) | 中文

## 功能

- **标题栏可拖动。** 将鼠标移到标题栏上会显示移动光标，拖动即可调整面板位置。页面未刷新期间，关闭后重新打开面板仍会保留上次的位置。
- **双击复位。** 双击标题栏即可将面板恢复到默认的左下角位置。
- **侧边栏底部按钮。** Cordis 徽标（设置上方）旁会新增两个小按钮：
  - `⠿` — 直接拖动面板；单击可展开或收起面板。
  - `↺` — 将面板恢复到默认位置。
- **动态尺寸。** 面板宽度收窄为 300px，行内边距也更紧凑。最大高度根据当前插件数量计算（每行约 96px），因此插件较少时面板更小，插件较多时也不会超过上限。
- **可逆且安全。** 插件停止或更新时，会还原它修改过的所有内联样式和事件监听器。插件不依赖硬编码的产品 DOM 选择器，而是从自身挂载的 slot 节点结构中定位面板。

## 安装

从本地目录安装：

```sh
dsh plugin --profile web add /path/to/cordis-panel-tools
```

从 GitHub 安装（推送本仓库后）：

```sh
dsh plugin --profile web add github:<你的用户名>/cordis-panel-tools
```

安装后重启 `dsh --profile web` 并刷新页面。本插件只影响 Web profile。

## 用法

1. 打开 Cordis 面板（侧边栏底部、设置上方的徽标；运行需要审批时也会自动打开）。
2. 抓住**标题栏**（`Cordis plugins` 一行）拖到任意位置。面板会悬浮在对话上方，不再遮挡内容。
3. 双击标题栏或点击 `↺`，即可恢复默认位置。

## 原理

这是一个由宿主端和浏览器端组成的标准 `dsh` 插件：

- `lib/index.js` — 宿主端模块。它提供空的 `apply` 方法，使该包可以参与 profile composition；随后由 `client-modules` 扫描并发现浏览器端模块。
- `lib/client.js` — 浏览器端模块，通过 `exports["./client"]` 和 `package.json` 中的 `dsh.client` 声明发布。它注册到 `sidebar.footer.action` slot，从自身节点出发遍历 DOM，找到 Cordis 入口和悬浮面板；再为标题栏添加基于 Pointer 事件的拖动，并通过 `MutationObserver` 根据插件行数调整面板尺寸。
- `cordis.patch.yml` — 安装该行的 loader patch（`dsh.bundle`）。

插件卸载时会清理所有样式、事件监听器及其他改动。

## 许可证

MITNC-1.0（`LicenseRef-MITNC-1.0`）— 详见 [LICENSE](LICENSE)。该协议不包含 Anthropic, PBC 及其关联方。
