# Cordis Panel Tools（Cordis 面板工具）

[![License: MIT](https://img.shields.io/badge/license-MIT-0B7285?style=flat-square)](LICENSE)
![DSH-Web](https://img.shields.io/badge/DSH-Web-5B4CF0?style=flat-square)
![Node.js](https://img.shields.io/badge/Node.js-%5E20%20%7C%20%3E%3D22-339933?style=flat-square&logo=nodedotjs&logoColor=white)

一个轻量的 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（`dsh`）**Web 端**插件，让左下角悬浮的 **Cordis 调试面板**（插件清单 / 运行控制面板）用起来像一个真正的窗口：

- **随处拖动**——抓住标题栏就能把它移开，不再挡视野。
- **一键复位**——点 `↺` 或双击标题栏，回到默认位置。
- **紧凑自适应**——宽度 300px，高度随插件数量伸缩，封顶 `min(55vh, 460px)`。

> [English](README.md) | 中文

## 功能

- **标题栏可拖动**。鼠标悬停面板标题栏显示 move 光标；拖到哪停在哪。面板关闭再打开会记住上次位置（页面存活期间）。
- **双击还原**。双击标题栏，面板回到默认的左下角位置。
- **侧边栏底部按钮**。Cordis 徽标（设置上方）旁新增两个小按钮：
  - `⠿` — 直接拖动面板；单击则开关面板。
  - `↺` — 还原面板默认位置。
- **动态尺寸**。面板收窄到 300px，行内边距更紧凑；最大高度按插件行数实时计算（约每行 96px）——插件少就是小框，插件多了也不会超过上限。
- **可逆且安全**。插件停止/更新时，所有内联样式与事件监听都会被还原；不使用任何硬编码的产品 DOM 选择器，而是从自己挂载的 slot 节点结构遍历定位面板。

## 安装

本地目录安装：

```sh
dsh plugin --profile web add /path/to/cordis-panel-tools
```

GitHub 安装（推送本仓库后）：

```sh
dsh plugin --profile web add github:<你的用户名>/cordis-panel-tools
```

安装后重启 `dsh --profile web` 并刷新页面。本插件只影响 Web profile。

## 用法

1. 打开 Cordis 面板（侧边栏底部、设置上方的徽标；有运行需要审批时也会自动弹出）。
2. 抓住**标题栏**（"Cordis plugins" 一行）拖到任意位置——它悬浮在对话上方，不再遮挡。
3. 双击标题栏或点 `↺` 即可复位。

## 原理

标准的双面（dual-face）`dsh` 插件：

- `lib/index.js` — host 半面：空 `apply`，使包可作为 composition 中的一行并被 `client-modules` 扫描到浏览器半面。
- `lib/client.js` — 浏览器半面，通过 `exports["./client"]` 与 `package.json` 的 `dsh.client` 声明分发。它在 `sidebar.footer.action` slot 注册，从自身节点向上结构遍历找到 Cordis 入口与悬浮面板，给标题栏挂上基于 Pointer 事件的拖动，并用 `MutationObserver` 按插件行数调整面板尺寸。
- `cordis.patch.yml` — 安装行的 loader patch（`dsh.bundle`）。

所有改动（样式、监听、内联样式）在卸载时都会清理。

## 开发

```sh
npm run check   # 语法检查两个半面
```

目录结构：

```
cordis-panel-tools/
├── package.json       # dsh.bundle + dsh.client 声明
├── cordis.patch.yml   # loader patch：安装插件行
├── lib/
│   ├── index.js       # host 半面（空 apply）
│   └── client.js      # 浏览器半面（全部功能）
└── README.md / README.zh.md
```

## 发布到 awesome-dsh-plugin 精选列表

包已满足 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 的收录要求（声明了 `dsh.bundle`，可 `dsh plugin add` 安装）。入选步骤：

1. 把本仓库推到 GitHub，并打上 `dsh-plugin` topic。
2. （推荐）用你自己的 scope 发布 npm——若改了包名，请同步 `cordis.patch.yml` 里的 `name`。预构建的 npm 安装可免 `allowBuilds` 授权。
3. 提 PR，在他们的 `README.md`（英文）与 `README.zh.md`（中文）的 **UI Enhancements / UI 增强** 分类下各加一行：

   ```markdown
   - [你的用户名/cordis-panel-tools](https://github.com/你的用户名/cordis-panel-tools) – 让悬浮的 Cordis 调试面板可拖动、可复位、并按插件数量自适应尺寸。
   ```

合并后站点会自动重建。

## License

MIT — 见 [LICENSE](LICENSE)。
