# Cordis Panel Tools

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](LICENSE)
![DSH-Web](https://img.shields.io/badge/DSH-Web-5B4CF0?style=flat-square)
![Node.js](https://img.shields.io/badge/Node.js-%5E20%20%7C%20%3E%3D22-339933?style=flat-square&logo=nodedotjs&logoColor=white)

A lightweight [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (`dsh`) **Web UI** plugin that turns the floating **Cordis debug panel**—the plugin inventory and run-control panel in the bottom-left corner—into a movable window:

- **Drag it anywhere** — grab the title bar and move it out of the way.
- **Reset in one click** — click the `↺` button or double-click the title bar to restore the default position.
- **Compact and adaptive** — the panel is 300px wide and grows with the number of plugins, up to `min(55vh, 460px)`.

> English | [中文](README.zh.md)

## Features

- **Draggable title bar.** Hover over the header to see the move cursor, then drag to reposition the panel. Its position is remembered for the lifetime of the page and restored when the panel is closed and reopened.
- **Double-click to reset.** Double-click the title bar to return the panel to its default bottom-left position.
- **Sidebar footer controls.** Two small buttons appear next to the Cordis badge above Settings:
  - `⠿` — drag the panel directly, or click to toggle it open and closed.
  - `↺` — reset the panel to its default position.
- **Dynamic sizing.** The panel is narrowed to 300px with tighter row padding. Its maximum height is computed from the live plugin count (about 96px per row), so a short list stays compact while a long list remains within the limit.
- **Reversible and safe.** When the plugin stops or updates, it restores every inline style and event listener it changed. It does not rely on hard-coded product DOM selectors; instead, it locates the panel structurally from its own mounted slot node.

## Install

From a local checkout:

```sh
dsh plugin --profile web add /path/to/cordis-panel-tools
```

From GitHub (after pushing this repository):

```sh
dsh plugin --profile web add github:<your-username>/cordis-panel-tools
```

After installation, restart `dsh --profile web` and refresh the page. The plugin affects only the Web profile.

## Usage

1. Open the Cordis panel (the badge above Settings in the sidebar footer; it also opens automatically when a run needs approval).
2. Grab the **title bar** (`Cordis plugins`) and drag it anywhere. The panel floats above the conversation instead of blocking it.
3. Double-click the title bar or click `↺` to restore the default position.

## How it works

This is a standard two-part `dsh` plugin:

- `lib/index.js` — the host-side module. It exposes an empty `apply` method so the package can participate in profile composition; `client-modules` then discovers its browser-side module.
- `lib/client.js` — the browser-side module, exposed through `exports["./client"]` and the `dsh.client` declaration in `package.json`. It registers with the `sidebar.footer.action` slot, locates the Cordis entry and floating panel from its own DOM node, adds pointer-based dragging to the panel header, and resizes the panel from the plugin-row count with a `MutationObserver`.
- `cordis.patch.yml` — the loader patch that installs the row (`dsh.bundle`).

All styles, listeners, and other changes are cleaned up when the plugin is unloaded.

## License

MITNC-1.0 (`LicenseRef-MITNC-1.0`) — see [LICENSE](LICENSE). Excludes Anthropic, PBC and its affiliates.
