window.__ModuleLoader__.load({
	id: "@dsh-local/cordis-panel-tools",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		let react = require("react");

		// ── browser side of @dsh-local/cordis-panel-tools ────────────────────────
		// Makes the floating Cordis debug panel (bottom-left, fixed) draggable by
		// its title bar, shrinks it and sizes it dynamically by plugin count, and
		// adds a grip/toggle + reset control beside the Cordis badge in the
		// sidebar foot. All product-DOM access is structural (walking from our own
		// mounted node), never hard-coded selectors; every mutation is restored on
		// unmount.

		const canDom = typeof window !== "undefined" && typeof document !== "undefined" && typeof MutationObserver !== "undefined";

		let savedPos = { left: null, top: null };

		function walk(el, visit) {
			for (let i = 0; i < el.children.length; i++) {
				const c = el.children[i];
				if (visit(c)) return c;
				const deep = walk(c, visit);
				if (deep) return deep;
			}
			return null;
		}

		function walkAll(el, visit) {
			for (let i = 0; i < el.children.length; i++) {
				const c = el.children[i];
				visit(c);
				walkAll(c, visit);
			}
		}

		function looksLikeCordisEntry(el) {
			const st = window.getComputedStyle(el);
			if (st.display !== "flex") return false;
			const r = el.getBoundingClientRect();
			if (r.height < 20 || r.height > 64) return false;
			return walk(el, (n) => n.tagName === "BUTTON") !== null;
		}

		function findCordisEntry(anchor) {
			let node = anchor;
			for (let depth = 0; depth < 6 && node; depth++) {
				const parent = node.parentElement;
				if (!parent) break;
				const kids = parent.children;
				for (let i = 0; i < kids.length; i++) {
					const kid = kids[i];
					if (kid === node) continue;
					if (looksLikeCordisEntry(kid)) return kid;
				}
				node = parent;
			}
			return null;
		}

		function findPanel(entry) {
			return walk(entry, (n) => {
				const st = window.getComputedStyle(n);
				if (st.position !== "fixed") return false;
				const r = n.getBoundingClientRect();
				return r.width >= 300 && r.height >= 90;
			});
		}

		function findHeader(panel) {
			for (let i = 0; i < panel.children.length; i++) {
				const c = panel.children[i];
				if (window.getComputedStyle(c).display === "flex") return c;
			}
			return panel.firstElementChild;
		}

		function findBadge(entry) {
			return walk(entry, (n) => n.tagName === "BUTTON" && n.getBoundingClientRect().width >= 24);
		}

		function collectRows(panel) {
			const rows = [];
			walkAll(panel, (n) => {
				if (n.tagName === "LI" && n.parentElement && n.parentElement.tagName === "UL") rows.push(n);
			});
			return rows;
		}

		function resetPanel(panel) {
			savedPos.left = null;
			savedPos.top = null;
			panel.style.left = "";
			panel.style.top = "";
			panel.style.bottom = "";
		}

		function makeDraggable(panel, handle, opts) {
			let session = null;
			const move = (e) => {
				if (!session) return;
				const dx = e.clientX - session.startX;
				const dy = e.clientY - session.startY;
				if (!session.moved && Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
				session.moved = true;
				let nx = session.rectLeft + dx;
				let ny = session.rectTop + dy;
				const vw = window.innerWidth;
				const vh = window.innerHeight;
				nx = Math.max(6, Math.min(nx, vw - session.width - 6));
				ny = Math.max(6, Math.min(ny, vh - session.height - 6));
				panel.style.left = nx + "px";
				panel.style.top = ny + "px";
				panel.style.bottom = "";
			};
			const up = (e) => {
				if (!session) return;
				const moved = session.moved;
				session = null;
				handle.removeEventListener("pointermove", move);
				handle.removeEventListener("pointerup", up);
				handle.removeEventListener("pointercancel", up);
				if (moved) {
					const r = panel.getBoundingClientRect();
					savedPos.left = Math.round(r.left);
					savedPos.top = Math.round(r.top);
				}
				if (opts && opts.onEnd) opts.onEnd(moved);
			};
			const down = (e) => {
				if (e.button !== 0) return;
				e.preventDefault();
				const rect = panel.getBoundingClientRect();
				session = { startX: e.clientX, startY: e.clientY, rectLeft: rect.left, rectTop: rect.top, width: rect.width, height: rect.height, moved: false };
				try { handle.setPointerCapture(e.pointerId); } catch (_) { /* noop */ }
				handle.addEventListener("pointermove", move);
				handle.addEventListener("pointerup", up);
				handle.addEventListener("pointercancel", up);
			};
			handle.addEventListener("pointerdown", down);
			return () => {
				handle.removeEventListener("pointerdown", down);
				handle.removeEventListener("pointermove", move);
				handle.removeEventListener("pointerup", up);
				handle.removeEventListener("pointercancel", up);
			};
		}

		function attachPanelDrag(panel) {
			const header = findHeader(panel);
			if (!header) return () => {};
			const savedCursor = header.style.cursor;
			const savedTitle = header.getAttribute("title");
			header.style.cursor = "move";
			header.setAttribute("title", "拖动标题栏移动面板；双击还原默认位置");
			if (savedPos.left !== null) {
				panel.style.left = savedPos.left + "px";
				panel.style.top = savedPos.top + "px";
				panel.style.bottom = "";
			}
			const detachDrag = makeDraggable(panel, header);
			const dbl = (e) => { e.preventDefault(); resetPanel(panel); };
			header.addEventListener("dblclick", dbl);
			return () => {
				detachDrag();
				header.removeEventListener("dblclick", dbl);
				header.style.cursor = savedCursor;
				if (savedTitle === null) header.removeAttribute("title");
				else header.setAttribute("title", savedTitle);
			};
		}

		// Compact + dynamic sizing by plugin-row count; returns a restore fn.
		function compactPanel(panel) {
			const prev = [];
			const set = (el, prop, value) => {
				const old = el.style[prop];
				el.style[prop] = value;
				prev.push(() => { el.style[prop] = old; });
			};
			set(panel, "width", "300px");
			const header = findHeader(panel);
			const rows = collectRows(panel);
			for (const row of rows) {
				set(row, "padding", "6px 10px");
				set(row, "gap", "4px");
			}
			const headerH = header ? header.getBoundingClientRect().height : 44;
			const est = headerH + rows.length * 96 + 44;
			const vh = window.innerHeight;
			const cap = Math.min(vh * 0.55, 460);
			set(panel, "maxHeight", Math.max(140, Math.min(est, cap)) + "px");
			set(panel, "height", "auto");
			return () => { for (const fn of prev) fn(); };
		}

		function DragControl() {
			const rootRef = react.useRef(null);
			const gripRef = react.useRef(null);
			const [open, setOpen] = react.useState(false);

			react.useEffect(() => {
				const anchor = rootRef.current;
				if (!anchor) return;
				let container = anchor.parentElement;
				const entryAtMount = findCordisEntry(anchor);
				if (entryAtMount) {
					while (container && !container.contains(entryAtMount)) container = container.parentElement;
				}
				if (!container) return;
				let detachHeader = null;
				let detachCompact = null;
				const sync = () => {
					const entry = findCordisEntry(anchor);
					const panel = entry ? findPanel(entry) : null;
					if (panel) {
						if (!detachHeader) detachHeader = attachPanelDrag(panel);
						if (detachCompact) { detachCompact(); detachCompact = null; }
						detachCompact = compactPanel(panel);
						setOpen(true);
					} else {
						if (detachHeader) { detachHeader(); detachHeader = null; }
						if (detachCompact) { detachCompact(); detachCompact = null; }
						setOpen(false);
					}
				};
				sync();
				const observer = new MutationObserver(sync);
				observer.observe(container, { subtree: true, childList: true });
				return () => {
					observer.disconnect();
					if (detachHeader) detachHeader();
					if (detachCompact) detachCompact();
				};
			}, []);

			const toggle = react.useCallback(() => {
				const anchor = rootRef.current;
				const entry = anchor ? findCordisEntry(anchor) : null;
				const badge = entry ? findBadge(entry) : null;
				if (badge) badge.click();
			}, []);

			react.useEffect(() => {
				if (!open) return;
				const anchor = rootRef.current;
				const grip = gripRef.current;
				const entry = anchor ? findCordisEntry(anchor) : null;
				const panel = entry ? findPanel(entry) : null;
				if (!panel || !grip) return;
				return makeDraggable(panel, grip, { onEnd: (moved) => { if (!moved) toggle(); } });
			}, [open, toggle]);

			return react.createElement("div",
				{ ref: rootRef, className: "cdg-cluster", title: "Cordis 面板工具" },
				react.createElement("button", {
					ref: gripRef,
					type: "button",
					className: "cdg-btn",
					title: open ? "拖动移动面板；点击关闭面板" : "点击打开 Cordis 面板；打开后可拖动",
					"aria-label": "Cordis 面板：拖动 / 开关",
					onClick: () => { if (!open) toggle(); }
				}, "\u283F"),
				react.createElement("button", {
					type: "button",
					className: "cdg-btn",
					title: "还原面板默认位置",
					"aria-label": "还原面板位置",
					onClick: () => {
						const anchor = rootRef.current;
						const entry = anchor ? findCordisEntry(anchor) : null;
						const panel = entry ? findPanel(entry) : null;
						if (panel) resetPanel(panel);
					}
				}, "\u21BA")
			);
		}

		const CSS_TEXT = [
			".cdg-cluster{display:flex;flex-direction:column;align-items:center;gap:2px;margin:0;flex:none}",
			".cdg-btn{width:28px;height:28px;padding:0;border:none;border-radius:999px;background:transparent;color:var(--dsw-alias-label-tertiary);font-size:14px;line-height:1;cursor:grab;display:inline-flex;align-items:center;justify-content:center;font-family:inherit;flex:none}",
			".cdg-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}",
			".cdg-btn:active{cursor:grabbing}"
		].join("\n");

		function ensureCss() {
			if (typeof document === "undefined") return;
			if (document.querySelector("style[data-cordis-panel-tools-css]")) return;
			const tag = document.createElement("style");
			tag.setAttribute("data-cordis-panel-tools-css", "");
			tag.textContent = CSS_TEXT;
			document.head.appendChild(tag);
		}

		module.exports = {
			name: "cordis-panel-tools",
			inject: ["slots"],
			apply(ctx) {
				if (!canDom) return;
				ensureCss();
				ctx.slots.inject("sidebar.footer.action", () => ctx.slots.register(
					{ name: "sidebar.footer.action", id: "cordis-panel-drag", order: 1, label: "Cordis 面板工具" },
					() => react.createElement(DragControl)
				));
			}
		};
		return module.exports;
	}
});
