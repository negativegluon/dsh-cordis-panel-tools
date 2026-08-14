# Changelog

All notable changes to this project are documented in this file.

## [1.0.0] - 2026-08-15

### Added

- Initial release.
- Draggable floating Cordis debug panel: drag by title bar, double-click to reset.
- Sidebar-foot controls next to the Cordis badge: `⠿` (drag / toggle open) and `↺` (reset position).
- Compact + dynamic sizing: 300px width, height computed from the live plugin-row count, capped at `min(55vh, 460px)`.
- Structural DOM discovery from the plugin's own slot node — no hard-coded product selectors; all changes are reverted on unload.
