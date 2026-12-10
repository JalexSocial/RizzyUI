import { r as rizzyRequire } from "./bootstrap-Lwb5P2ZX.js";
// src/js/lib/components/rzBrowser.js
function rzBrowser() {
	return {
		screenSize: "",
		/**
		* Executes the `setDesktopScreenSize` operation.
		* @returns {any} Returns the result of `setDesktopScreenSize` when applicable.
		*/
		setDesktopScreenSize() {
			this.screenSize = "";
		},
		/**
		* Executes the `setTabletScreenSize` operation.
		* @returns {any} Returns the result of `setTabletScreenSize` when applicable.
		*/
		setTabletScreenSize() {
			this.screenSize = "max-w-2xl";
		},
		/**
		* Executes the `setPhoneScreenSize` operation.
		* @returns {any} Returns the result of `setPhoneScreenSize` when applicable.
		*/
		setPhoneScreenSize() {
			this.screenSize = "max-w-sm";
		},
		getBrowserBorderCss() {
			return [this.screenSize, this.screenSize === "" ? "border-none" : "border-x"];
		},
		getDesktopScreenCss() {
			return [this.screenSize === "" ? "text-foreground forced-color-adjust-auto dark:text-foreground" : "opacity-60"];
		},
		getTabletScreenCss() {
			return [this.screenSize === "max-w-2xl" ? "text-foreground forced-color-adjust-auto dark:text-foreground" : "opacity-60"];
		},
		getPhoneScreenCss() {
			return [this.screenSize === "max-w-sm" ? "text-foreground forced-color-adjust-auto dark:text-foreground" : "opacity-60"];
		}
	};
}
// src/js/lib/components/rzCodeViewer.js
function rzCodeViewer() {
	let destroyed = false;
	return {
		expand: false,
		border: true,
		copied: false,
		copyTitle: "Copy",
		copiedTitle: "Copied!",
		/**
		* Executes the `init` operation.
		* @returns {any} Returns the result of `init` when applicable.
		*/
		destroy() {
			destroyed = true;
		},
		init() {
			const assets = JSON.parse(this.$el.dataset.assets);
			const codeId = this.$el.dataset.codeid;
			const nonce = this.$el.dataset.nonce;
			this.copyTitle = this.$el.dataset.copyTitle || this.copyTitle;
			this.copiedTitle = this.$el.dataset.copiedTitle || this.copiedTitle;
			rizzyRequire(assets, {
				success: function() {
					if (destroyed) return;
					const codeBlock = document.getElementById(codeId);
					if (window.hljs && codeBlock) window.hljs.highlightElement(codeBlock);
				},
				error: function() {
					console.error("Failed to load Highlight.js");
				}
			}, nonce);
		},
		notCopied() {
			return !this.copied;
		},
		disableCopied() {
			this.copied = false;
		},
		toggleExpand() {
			this.expand = !this.expand;
		},
		copyHTML() {
			navigator.clipboard.writeText(this.$refs.codeBlock.textContent);
			this.copied = !this.copied;
		},
		getCopiedTitle() {
			return this.copied ? this.copiedTitle : this.copyTitle;
		},
		getCopiedCss() {
			return [this.copied ? "focus-visible:outline-success" : "focus-visible:outline-foreground"];
		},
		getExpandCss() {
			return [this.expand ? "" : "max-h-60"];
		},
		getExpandButtonCss() {
			return this.expand ? "rotate-180" : "rotate-0";
		}
	};
}
// src/js/lib/components/rzEmbeddedPreview.js
function rzEmbeddedPreview() {
	return {
		iframe: null,
		onDarkModeToggle: null,
		onLoad: null,
		scheduleResize: null,
		resizeObserver: null,
		contentObserver: null,
		retryTimer: null,
		growStreak: 0,
		/**
		* Executes the `init` operation.
		* @returns {any} Returns the result of `init` when applicable.
		*/
		init() {
			try {
				const iframe = this.$refs.iframe;
				this.iframe = iframe;
				if (!iframe) return;
				this.scheduleResize = this.debounce(() => this.resizeIframe(iframe), 50);
				this.onLoad = () => this.watchContent();
				iframe.addEventListener?.("load", this.onLoad);
				this.watchContent();
				this.resizeObserver = new ResizeObserver(() => this.scheduleResize());
				this.resizeObserver.observe(iframe);
				this.onDarkModeToggle = (event) => {
					iframe.contentWindow?.postMessage(event.detail, "*");
				};
				window.addEventListener("darkModeToggle", this.onDarkModeToggle);
			} catch (error) {
				console.error("Cannot access iframe content");
			}
		},
		watchContent() {
			const iframe = this.iframe;
			this.contentObserver?.disconnect();
			this.contentObserver = null;
			this.resizeIframe(iframe);
			const body = iframe?.contentDocument?.body;
			if (!body) return;
			const Observer = iframe.contentWindow?.ResizeObserver ?? ResizeObserver;
			this.contentObserver = new Observer(() => this.scheduleResize());
			this.contentObserver.observe(body);
		},
		resizeIframe(iframe) {
			if (iframe) try {
				const iframeDocument = iframe.contentDocument || iframe.contentWindow?.document;
				if (iframeDocument) {
					const iframeBody = iframeDocument.body;
					if (!iframeBody) {
						if (!this.retryTimer) this.retryTimer = setTimeout(() => {
							this.retryTimer = null;
							this.resizeIframe(iframe);
						}, 150);
					} else {
						const content = iframeBody.scrollHeight;
						const newHeight = content + 15;
						const current = parseFloat(iframe.style.height) || iframe.clientHeight || 0;
						if (Math.abs(newHeight - current) < 1) return;
						const fillsViewport = Math.abs(content - (iframe.clientHeight || current)) <= 1;
						if (newHeight > current && current > 0 && fillsViewport) {
							this.growStreak = (this.growStreak || 0) + 1;
							if (this.growStreak > 5) return;
						} else this.growStreak = 0;
						iframe.style.height = newHeight + "px";
					}
				}
			} catch (error) {
				console.error("Error resizing iframe:", error);
			}
		},
		debounce(func, timeout = 300) {
			let timer;
			return (...args) => {
				clearTimeout(timer);
				timer = setTimeout(() => {
					func.apply(this, args);
				}, timeout);
			};
		},
		/**
		* Executes the `destroy` operation.
		* @returns {any} Returns the result of `destroy` when applicable.
		*/
		destroy() {
			window.removeEventListener("darkModeToggle", this.onDarkModeToggle);
			this.iframe?.removeEventListener?.("load", this.onLoad);
			this.resizeObserver?.disconnect();
			this.resizeObserver = null;
			this.contentObserver?.disconnect();
			this.contentObserver = null;
			clearTimeout(this.retryTimer);
			this.retryTimer = null;
		}
	};
}
// src/js/lib/components/rzEventViewer.js
var PREVIEW_MAX_LENGTH = 160;
function rzEventViewer() {
	return {
		eventNames: [],
		entries: [],
		error: null,
		paused: false,
		copied: false,
		copyTitle: "Copy",
		copiedTitle: "Copied!",
		listeningStatusText: "Listening",
		pausedStatusText: "Paused",
		expandText: "Expand event details",
		collapseText: "Collapse event details",
		target: "window",
		targetEl: null,
		maxEntries: 200,
		autoScroll: true,
		pretty: true,
		showTimestamp: true,
		showEventMeta: false,
		level: "info",
		filterPath: "",
		stickToBottom: true,
		expandedEntryId: null,
		_handlers: /* @__PURE__ */ new Map(),
		_boundEvents: /* @__PURE__ */ new Set(),
		_entryId: 0,
		hasError() {
			return this.error !== null;
		},
		isPaused() {
			return this.paused;
		},
		notPaused() {
			return !this.paused;
		},
		notCopied() {
			return !this.copied;
		},
		entryCount() {
			return this.entries.length;
		},
		getStatusText() {
			return this.paused ? this.pausedStatusText : this.listeningStatusText;
		},
		init() {
			this.target = this.$el.dataset.target || "window";
			this.maxEntries = Number.parseInt(this.$el.dataset.maxEntries || "200", 10);
			this.autoScroll = this.parseBoolean(this.$el.dataset.autoScroll, true);
			this.pretty = this.parseBoolean(this.$el.dataset.pretty, true);
			this.showTimestamp = this.parseBoolean(this.$el.dataset.showTimestamp, true);
			this.showEventMeta = this.parseBoolean(this.$el.dataset.showEventMeta, false);
			this.level = this.$el.dataset.level || "info";
			this.filterPath = this.$el.dataset.filter || "";
			this.copyTitle = this.$el.dataset.copyTitle || this.copyTitle;
			this.copiedTitle = this.$el.dataset.copiedTitle || this.copiedTitle;
			this.listeningStatusText = this.$el.dataset.listeningText || this.listeningStatusText;
			this.pausedStatusText = this.$el.dataset.pausedText || this.pausedStatusText;
			this.expandText = this.$el.dataset.expandText || this.expandText;
			this.collapseText = this.$el.dataset.collapseText || this.collapseText;
			this.eventNames = this.resolveEventNames();
			if (this.eventNames.length === 0) {
				this.error = "At least one event name is required.";
				return;
			}
			this.targetEl = this.resolveTargetElement(this.target);
			if (!this.targetEl) {
				this.error = `Unable to resolve target: ${this.target}`;
				return;
			}
			for (const eventName of this.eventNames) {
				const handler = this.createHandler(eventName);
				this._handlers.set(eventName, handler);
				this.targetEl.addEventListener(eventName, handler);
				this._boundEvents.add(eventName);
			}
			this.appendSystemEntry(`Listening for: ${this.eventNames.join(", ")}`);
		},
		destroy() {
			if (this.targetEl) for (const [eventName, handler] of this._handlers.entries()) this.targetEl.removeEventListener(eventName, handler);
			this._handlers.clear();
			this._boundEvents.clear();
		},
		parseBoolean(value, defaultValue) {
			if (typeof value !== "string" || value.length === 0) return defaultValue;
			return value === "true";
		},
		resolveEventNames() {
			const names = [];
			const single = this.$el.dataset.eventName || "";
			const multiple = this.$el.dataset.eventNames || "";
			if (single.trim().length > 0) names.push(single.trim());
			if (multiple.trim().length > 0) {
				const raw = multiple.trim();
				if (raw.startsWith("[")) try {
					const parsed = JSON.parse(raw);
					if (Array.isArray(parsed)) for (const entry of parsed) if (typeof entry === "string") names.push(entry.trim());
					else this.appendSystemEntry("Ignored non-string event name in JSON array.");
				} catch {
					this.appendSystemEntry("Failed to parse JSON event names; treating as CSV.");
					names.push(...raw.split(",").map((part) => part.trim()));
				}
				else names.push(...raw.split(",").map((part) => part.trim()));
			}
			const deduped = [];
			const seen = /* @__PURE__ */ new Set();
			for (const name of names) {
				if (!name || seen.has(name)) continue;
				seen.add(name);
				deduped.push(name);
			}
			return deduped;
		},
		resolveTargetElement(target) {
			if (target === "window") return window;
			if (target === "document") return document;
			return document.querySelector(target);
		},
		createHandler(eventName) {
			return (evt) => {
				if (this.paused) return;
				const eventType = evt?.type || eventName;
				const rawDetail = evt instanceof CustomEvent ? evt.detail : evt?.detail;
				const filteredDetail = this.applyFilter(rawDetail, this.filterPath);
				this.entries.push(this.buildEntry(eventType, filteredDetail));
				this.enforceMaxEntries();
				this.scrollToBottom();
			};
		},
		buildEntry(eventType, detail) {
			const timestamp = this.showTimestamp ? `[${(/* @__PURE__ */ new Date()).toLocaleTimeString()}]` : "";
			const bodyRaw = this.stringifyDetail(detail, this.pretty);
			const bodyPreview = this.buildBodyPreview(detail);
			const withMetaRaw = this.appendMetaSuffix(bodyRaw);
			const withMetaPreview = this.appendMetaSuffix(bodyPreview);
			return {
				id: `${eventType}-${this._entryId++}`,
				type: eventType,
				level: this.level,
				hasTimestamp: this.showTimestamp,
				timestamp,
				bodyRaw: withMetaRaw,
				bodyPreview: withMetaPreview,
				body: withMetaRaw,
				expanded: false,
				toggleLabel: this.expandText,
				toggleClass: ""
			};
		},
		buildBodyPreview(detail) {
			if (detail === void 0) return "undefined";
			if (detail === null) return "null";
			if (typeof detail === "string") return this.truncatePreview(this.toSingleLine(detail.trim()));
			const compact = this.stringifyDetail(detail, false);
			return this.truncatePreview(this.toSingleLine(compact));
		},
		appendMetaSuffix(value) {
			if (!this.showEventMeta) return value;
			return `${value} [level:${this.level}]`;
		},
		toSingleLine(value) {
			return value.replace(/\s+/g, " ").trim();
		},
		truncatePreview(value) {
			if (value.length <= PREVIEW_MAX_LENGTH) return value;
			return `${value.slice(0, 159)}…`;
		},
		enforceMaxEntries() {
			if (this.entries.length > this.maxEntries) this.entries.splice(0, this.entries.length - this.maxEntries);
			if (this.expandedEntryId && !this.entries.some((entry) => entry.id === this.expandedEntryId)) this.expandedEntryId = null;
		},
		handleConsoleScroll() {
			if (!this.$refs.console) return;
			const distanceFromBottom = this.$refs.console.scrollHeight - (this.$refs.console.scrollTop + this.$refs.console.clientHeight);
			this.stickToBottom = distanceFromBottom < 12;
		},
		scrollToBottom() {
			if (!this.autoScroll || !this.stickToBottom) return;
			this.$nextTick(() => {
				if (this.$refs.console) this.$refs.console.scrollTop = this.$refs.console.scrollHeight;
			});
		},
		toggleEntryExpansion(event) {
			const entryId = event?.currentTarget?.dataset?.entryId || event?.target?.dataset?.entryId;
			if (!entryId) return;
			const nextExpandedId = this.expandedEntryId === entryId ? null : entryId;
			this.expandedEntryId = nextExpandedId;
			for (const entry of this.entries) {
				const isExpanded = entry.id === this.expandedEntryId;
				entry.expanded = isExpanded;
				entry.toggleClass = isExpanded ? "rotate-90" : "";
				entry.toggleLabel = isExpanded ? this.collapseText : this.expandText;
			}
		},
		stringifyDetail(value, prettyPrint) {
			if (value === void 0) return "undefined";
			if (value === null) return "null";
			if (typeof value === "string") return value;
			if (typeof value === "number" || typeof value === "boolean") return String(value);
			const seen = /* @__PURE__ */ new WeakSet();
			const isDomObject = (v) => {
				if (!v || typeof v !== "object") return false;
				if (typeof Node !== "undefined" && v instanceof Node) return true;
				if (typeof Window !== "undefined" && v instanceof Window) return true;
				return typeof v.nodeType === "number" && typeof v.nodeName === "string";
			};
			const replacer = (key, v) => {
				if (v === void 0) return "undefined";
				if (typeof v === "function") return "function (hidden)";
				if (typeof v === "bigint") return `${v}n`;
				if (typeof v === "symbol") return "symbol (hidden)";
				if (isDomObject(v)) return "element (hidden)";
				if (v && typeof v === "object") {
					if (seen.has(v)) return "[circular]";
					seen.add(v);
				}
				return v;
			};
			try {
				return prettyPrint ? JSON.stringify(value, replacer, 2) : JSON.stringify(value, replacer);
			} catch {
				return "[unserializable detail]";
			}
		},
		applyFilter(detail, path) {
			if (!path || path.trim().length === 0) return detail;
			const parts = path.split(".").map((segment) => segment.trim()).filter(Boolean);
			let current = detail;
			for (const part of parts) {
				if (current === null || current === void 0) return;
				if (typeof current !== "object" || !(part in current)) return;
				current = current[part];
			}
			return current;
		},
		appendSystemEntry(message) {
			const preview = this.truncatePreview(this.toSingleLine(message));
			this.entries.push({
				id: `system-${this._entryId++}`,
				type: "system",
				level: "info",
				hasTimestamp: false,
				timestamp: "",
				bodyRaw: message,
				bodyPreview: preview,
				body: message,
				expanded: false,
				toggleLabel: this.expandText,
				toggleClass: ""
			});
			this.enforceMaxEntries();
			this.scrollToBottom();
		},
		clearEntries() {
			this.entries = [];
			this.expandedEntryId = null;
			this.stickToBottom = true;
		},
		togglePaused() {
			this.paused = !this.paused;
		},
		disableCopied() {
			this.copied = false;
		},
		getCopiedTitle() {
			return this.copied ? this.copiedTitle : this.copyTitle;
		},
		getCopiedCss() {
			return [this.copied ? "focus-visible:outline-success" : "focus-visible:outline-foreground"];
		},
		async copyEntries() {
			const payload = this.entries.map((entry) => `${entry.hasTimestamp ? `${entry.timestamp} ` : ""}${entry.type} ${entry.bodyRaw}`).join("\n");
			if (!(navigator.clipboard && typeof navigator.clipboard.writeText === "function")) return;
			try {
				await navigator.clipboard.writeText(payload);
				this.copied = true;
			} catch {
				this.copied = false;
			}
		}
	};
}
// src/js/lib/components/rzMarkdown.js
function rzMarkdown() {
	return { 
	/**
	* Executes the `init` operation.
	* @returns {any} Returns the result of `init` when applicable.
	*/
init() {
		const assets = JSON.parse(this.$el.dataset.assets);
		const nonce = this.$el.dataset.nonce;
		rizzyRequire(assets, {
			success: function() {
				window.hljs.highlightAll();
			},
			error: function() {
				console.error("Failed to load Highlight.js");
			}
		}, nonce);
	} };
}
// src/js/lib/components/rzQuickReferenceContainer.js
function rzQuickReferenceContainer() {
	return {
		headings: [],
		currentHeadingId: "",
		init() {
			this.headings = JSON.parse(this.$el.dataset.headings || "[]");
			this.currentHeadingId = this.$el.dataset.currentheadingid || "";
		},
		handleHeadingClick() {
			const id = this.$el.dataset.headingid;
			window.requestAnimationFrame(() => {
				this.currentHeadingId = id;
			});
		},
		setCurrentHeading(id) {
			if (this.headings.includes(id)) this.currentHeadingId = id;
		},
		getSelectedCss() {
			const id = this.$el.dataset.headingid;
			return { "font-bold": this.currentHeadingId === id };
		},
		getSelectedAriaCurrent() {
			const id = this.$el.dataset.headingid;
			return this.currentHeadingId === id ? "true" : null;
		}
	};
}
export { rzBrowser, rzCodeViewer, rzEmbeddedPreview, rzEventViewer, rzMarkdown, rzQuickReferenceContainer };

//# sourceMappingURL=docs-runtime-Yaj1vIvt.js.map