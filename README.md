# Cordis Panel Tools

[![License: MIT](https://img.shields.io/badge/license-MIT-0B7285?style=flat-square)](LICENSE)
![DSH-Web](https://img.shields.io/badge/DSH-Web-5B4CF0?style=flat-square)
![Node.js](https://img.shields.io/badge/Node.js-%5E20%20%7C%20%3E%3D22-339933?style=flat-square&logo=nodedotjs&logoColor=white)

A small [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (`dsh`) **Web UI** plugin that makes the floating **Cordis debug panel** — the plugin inventory / run-control panel in the bottom-left corner — behave like a real window:

- **Drag it anywhere** — grab the title bar and move it out of your way.
- **One-click reset** — restore the default spot with the ↺ button or a double-click.
- **Compact & auto-sized** — 300px wide, and the height grows with the number of plugins, capped at `min(55vh, 460px)`.

> English | [中文](README.zh.md)

## Features

- **Draggable title bar.** Hovering the panel header shows a move cursor; drag to reposition. The position is remembered while the page lives and reapplied after the panel is closed and reopened.
- **Double-click to reset.** Double-click the title bar to snap the panel back to its default bottom-left position.
- **Sidebar-foot controls.** Two small buttons appear next to the Cordis badge above Settings:
  - `⠿` — drag the panel directly, or click to toggle the panel open/closed.
  - `↺` — reset the panel to its default position.
- **Dynamic sizing.** The panel is narrowed to 300px and its rows get tighter padding; the max height is computed from the live plugin-row count (roughly 96px per row), so a single-plugin panel is a small box while a long inventory stays capped.
- **Reversible & safe.** All inline styles and event listeners are restored when the plugin stops or updates. The plugin never uses hard-coded product DOM selectors — it locates the panel structurally from its own mounted slot node.

## Install

From a local checkout:

```sh
dsh plugin --profile web add /path/to/cordis-panel-tools
```

From GitHub (after you push this repository):

```sh
dsh plugin --profile web add github:<your-username>/cordis-panel-tools
```

After installing, restart `dsh --profile web` and refresh the page. The plugin only affects the Web profile.

## Usage

1. Open the Cordis panel (the badge above Settings in the sidebar foot; it also opens automatically when a run needs approval).
2. Grab the **title bar** ("Cordis plugins") and drag it anywhere — it floats above the conversation instead of blocking it.
3. Double-click the title bar, or press `↺`, to put it back.

## How it works

This is a standard dual-face `dsh` plugin:

- `lib/index.js` — host half: an empty `apply`, so the package can be a row in the profile composition and is scanned by `client-modules` for its browser half.
- `lib/client.js` — browser half, shipped via `exports["./client"]` and the `dsh.client` declaration in `package.json`. It registers into the `sidebar.footer.action` slot, walks the DOM from its own node to find the Cordis entry and its floating panel, attaches pointer-based dragging to the panel header, and resizes the panel from the plugin-row count using a `MutationObserver`.
- `cordis.patch.yml` — the loader patch that installs the row (`dsh.bundle`).

Everything it changes (styles, listeners, inline styles) is cleaned up on unload.

## Development

```sh
npm run check   # syntax-check both halves
```

Structure:

```
cordis-panel-tools/
├── package.json       # dsh.bundle + dsh.client declarations
├── cordis.patch.yml   # loader patch: installs the plugin row
├── lib/
│   ├── index.js       # host half (empty apply)
│   └── client.js      # browser half (the whole feature)
└── README.md / README.zh.md
```

## Publishing to the awesome-dsh-plugin list

The package already satisfies the [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) acceptance requirements (`dsh.bundle` declared, installable via `dsh plugin add`). To get listed:

1. Push this repository to GitHub and add the `dsh-plugin` topic.
2. (Recommended) Publish to npm under your own scope — if you change the package name, keep `cordis.patch.yml`'s `name` in sync. Prebuilt npm installs skip the `allowBuilds` approval.
3. Open a PR adding one line to each of their `README.md` (English) and `README.zh.md` (中文) under **UI Enhancements / UI 增强**:

   ```markdown
   - [your-username/cordis-panel-tools](https://github.com/your-username/cordis-panel-tools) – Makes the floating Cordis debug panel draggable, resettable, and auto-sized by plugin count.
   ```

The site rebuilds automatically after the PR merges.

## License

MIT — see [LICENSE](LICENSE).
