import { r as rizzyRequire } from "./bootstrap-DL6kNr4u.js";
// src/js/lib/components/rzCarousel.js
function rzCarousel() {
	function parseJsonFromScriptId(id) {
		if (!id) return {};
		const el = document.getElementById(id);
		if (!el) {
			console.warn(`[rzCarousel] JSON script element #${id} not found.`);
			return {};
		}
		try {
			return JSON.parse(el.textContent || "{}");
		} catch (e) {
			console.error(`[rzCarousel] Failed to parse JSON from #${id}:`, e);
			return {};
		}
	}
	let destroyed = false;
	return {
		emblaApi: null,
		canScrollPrev: false,
		canScrollNext: false,
		selectedIndex: 0,
		scrollSnaps: [],
		/**
		* Executes the `init` operation.
		* @returns {any} Returns the result of `init` when applicable.
		*/
		init() {
			const assetsToLoad = (() => {
				try {
					return JSON.parse(this.$el.dataset.assets || "[]");
				} catch (e) {
					console.error("[rzCarousel] Bad assets JSON:", e);
					return [];
				}
			})();
			const nonce = this.$el.dataset.nonce || "";
			const config = parseJsonFromScriptId(this.$el.dataset.config);
			const options = config.Options || {};
			const pluginsConfig = config.Plugins || [];
			const self = this;
			if (assetsToLoad.length > 0 && typeof rizzyRequire === "function") rizzyRequire(assetsToLoad, {
				/**
				* Executes the `success` operation.
				* @returns {any} Returns the result of `success` when applicable.
				*/
				success() {
					if (destroyed) return;
					if (window.EmblaCarousel) self.initializeEmbla(options, pluginsConfig);
					else console.error("[rzCarousel] EmblaCarousel not found on window after loading assets.");
				},
				/**
				* Executes the `error` operation.
				* @param {any} err Input value for this method.
				* @returns {any} Returns the result of `error` when applicable.
				*/
				error(err) {
					console.error("[rzCarousel] Failed to load EmblaCarousel assets.", err);
				}
			}, nonce);
			else if (window.EmblaCarousel) this.initializeEmbla(options, pluginsConfig);
			else console.error("[rzCarousel] EmblaCarousel not found and no assets specified for loading.");
		},
		/**
		* Executes the `initializeEmbla` operation.
		* @param {any} options Input value for this method.
		* @param {any} pluginsConfig Input value for this method.
		* @returns {any} Returns the result of `initializeEmbla` when applicable.
		*/
		initializeEmbla(options, pluginsConfig) {
			if (destroyed || this.emblaApi) return;
			const viewport = this.$refs?.viewport ?? this.$el.querySelector("[x-ref=\"viewport\"]");
			if (!viewport) {
				console.error("[rzCarousel] Carousel viewport with x-ref=\"viewport\" not found.");
				return;
			}
			const instantiatedPlugins = this.instantiatePlugins(pluginsConfig);
			this.emblaApi = window.EmblaCarousel(viewport, options, instantiatedPlugins);
			this.emblaApi.on("select", this.onSelect.bind(this));
			this.emblaApi.on("reInit", this.onSelect.bind(this));
			this.onSelect();
		},
		/**
		* Executes the `instantiatePlugins` operation.
		* @param {any} pluginsConfig Input value for this method.
		* @returns {any} Returns the result of `instantiatePlugins` when applicable.
		*/
		instantiatePlugins(pluginsConfig) {
			if (!Array.isArray(pluginsConfig) || pluginsConfig.length === 0) return [];
			return pluginsConfig.map((pluginInfo) => {
				const constructor = window[pluginInfo.Name];
				if (typeof constructor !== "function") {
					console.error(`[rzCarousel] Plugin constructor '${pluginInfo.Name}' not found on window object.`);
					return null;
				}
				try {
					return constructor(pluginInfo.Options || {});
				} catch (e) {
					console.error(`[rzCarousel] Error instantiating plugin '${pluginInfo.Name}':`, e);
					return null;
				}
			}).filter(Boolean);
		},
		/**
		* Executes the `destroy` operation.
		* @returns {any} Returns the result of `destroy` when applicable.
		*/
		destroy() {
			destroyed = true;
			if (this.emblaApi) this.emblaApi.destroy();
			this.emblaApi = null;
		},
		/**
		* Executes the `onSelect` operation.
		* @returns {any} Returns the result of `onSelect` when applicable.
		*/
		onSelect() {
			if (!this.emblaApi) return;
			this.selectedIndex = this.emblaApi.selectedScrollSnap();
			this.canScrollPrev = this.emblaApi.canScrollPrev();
			this.canScrollNext = this.emblaApi.canScrollNext();
			this.scrollSnaps = this.emblaApi.scrollSnapList();
		},
		cannotScrollPrev() {
			return !this.canScrollPrev;
		},
		cannotScrollNext() {
			return !this.canScrollNext;
		},
		scrollPrev() {
			this.emblaApi?.scrollPrev();
		},
		scrollNext() {
			this.emblaApi?.scrollNext();
		},
		scrollTo(index) {
			this.emblaApi?.scrollTo(index);
		}
	};
}
// src/js/lib/components/rzChart.js
function rzChart() {
	let chart = null;
	let configSource = null;
	let onThemeChange = null;
	let destroyed = false;
	return {
		init() {
			const assetsToLoad = JSON.parse(this.$el.dataset.assets || "[]");
			const nonce = this.$el.dataset.nonce || "";
			const configScriptId = this.$el.dataset.configId;
			if (assetsToLoad.length > 0 && typeof rizzyRequire === "function") {
				rizzyRequire(assetsToLoad, {
					success: () => {
						if (!destroyed) this.tryInitializeChart(configScriptId);
					},
					error: (error) => console.error("[rzChart] Failed to load Chart.js assets.", error)
				}, nonce);
				return;
			}
			this.tryInitializeChart(configScriptId);
		},
		tryInitializeChart(configScriptId) {
			if (destroyed) return;
			if (!window.Chart) {
				console.error("[rzChart] Chart.js was not found on window.");
				return;
			}
			const configEl = document.getElementById(configScriptId);
			if (!configEl) {
				console.error(`[rzChart] Could not find configuration script with ID: ${configScriptId}`);
				return;
			}
			configSource = configEl.textContent || "{}";
			const config = this.buildConfig();
			if (!config) return;
			const canvas = this.$refs.canvas;
			if (!canvas) {
				console.error("[rzChart] Canvas reference was not found.");
				return;
			}
			chart = new window.Chart(canvas, config);
			onThemeChange = () => this.applyTheme();
			window.addEventListener("rz:theme-change", onThemeChange);
		},
		/** The Chart.js instance (not proxied), or null before the chart is created. */
		getChart() {
			return chart;
		},
		/** Parses the configuration source and resolves colors, callbacks, type and defaults. */
		buildConfig() {
			let config;
			try {
				config = JSON.parse(configSource || "{}");
			} catch (error) {
				console.error("[rzChart] Failed to parse JSON configuration.", error);
				return null;
			}
			if (!config.type) {
				const firstType = config.data?.datasets?.find((dataset) => dataset?.type)?.type;
				if (firstType) config.type = firstType;
			}
			this.resolveColorValues(config);
			this.resolveCallbacks(config);
			this.useThemedTooltip(config);
			if (config.options) {
				config.options.responsive = config.options.responsive ?? true;
				config.options.maintainAspectRatio = config.options.maintainAspectRatio ?? false;
			}
			return config;
		},
		/** Re-resolves theme colors and redraws without animation. */
		applyTheme() {
			if (!chart) return;
			const config = this.buildConfig();
			if (!config) return;
			if (config.options) chart.options = config.options;
			const datasets = config.data?.datasets ?? [];
			chart.data.datasets.forEach((dataset, index) => {
				const fresh = datasets[index];
				if (!fresh) return;
				for (const key of Object.keys(fresh)) if (key.toLowerCase().includes("color")) dataset[key] = fresh[key];
			});
			chart.update("none");
		},
		resolveColorValues(config) {
			const walk = (value) => {
				if (Array.isArray(value)) return value.map((item) => walk(item));
				if (!value || typeof value !== "object") return value;
				for (const key of Object.keys(value)) {
					const currentValue = value[key];
					if (typeof key === "string" && key.toLowerCase().includes("color")) {
						if (Array.isArray(currentValue)) {
							value[key] = currentValue.map((entry) => this._resolveColor(entry));
							continue;
						}
						if (currentValue && typeof currentValue === "object") {
							walk(currentValue);
							continue;
						}
						value[key] = this._resolveColor(currentValue);
						continue;
					}
					if (currentValue && typeof currentValue === "object") walk(currentValue);
				}
				return value;
			};
			walk(config);
		},
		_resolveColor(color, el = document.documentElement) {
			if (typeof color !== "string") return color;
			const value = color.trim();
			if (!value.startsWith("var(")) return value;
			const [varName, fallback] = value.slice(4, -1).trim().split(",").map((part) => part.trim());
			if (!varName) return value;
			return getComputedStyle(el).getPropertyValue(varName).trim() || fallback || value;
		},
		resolveCallbacks(config) {
			if (!config || !config.options) return;
			const resolveStringFn = (fnName) => {
				if (typeof fnName !== "string") return fnName;
				const parts = fnName.replace("window.", "").split(".");
				let context = window;
				for (const part of parts) {
					if (context[part] === void 0) return fnName;
					context = context[part];
				}
				return typeof context === "function" ? context : fnName;
			};
			if (config.options.plugins?.tooltip?.callbacks) {
				const callbacks = config.options.plugins.tooltip.callbacks;
				for (const key of Object.keys(callbacks)) callbacks[key] = resolveStringFn(callbacks[key]);
			}
			if (config.options.scales) for (const scaleKey of Object.keys(config.options.scales)) {
				const scale = config.options.scales[scaleKey];
				if (scale.ticks && scale.ticks.callback) scale.ticks.callback = resolveStringFn(scale.ticks.callback);
			}
		},
		/**
		* Replaces Chart.js's canvas tooltip with the chart's Tooltip element, styled by the theme, unless the
		* configuration turns tooltips off, asks for the canvas tooltip (enabled: true) or draws its own (external).
		*/
		useThemedTooltip(config) {
			var _config$options, _config$options$plugi;
			const element = this.$refs.tooltip;
			if (!element) return;
			config.options ?? (config.options = {});
			(_config$options = config.options).plugins ?? (_config$options.plugins = {});
			const tooltip = (_config$options$plugi = config.options.plugins).tooltip ?? (_config$options$plugi.tooltip = {});
			if (tooltip.enabled !== void 0 || tooltip.external) return;
			const customLabel = typeof tooltip.callbacks?.label === "function";
			tooltip.enabled = false;
			tooltip.external = (context) => this.renderTooltip(element, context, customLabel);
		},
		/** Fills and places the Tooltip element from Chart.js's tooltip model (text only, never HTML). */
		renderTooltip(element, { chart: instance, tooltip }, customLabel) {
			if (!tooltip || tooltip.opacity === 0 || !tooltip.dataPoints?.length) {
				element.hidden = true;
				return;
			}
			const { labelClass, itemClass, indicatorClass, itemLabelClass, itemValueClass } = element.dataset;
			const make = (className, text) => {
				const node = document.createElement("div");
				if (className) node.className = className;
				if (text != null) node.textContent = text;
				return node;
			};
			const radial = [
				"pie",
				"doughnut",
				"polarArea"
			];
			const nodes = [];
			const title = (tooltip.title ?? []).filter(Boolean).join(" ");
			if (title) nodes.push(make(labelClass, title));
			tooltip.dataPoints.forEach((point, index) => {
				const row = make(itemClass);
				const type = point.dataset?.type ?? instance.config.type;
				const colors = tooltip.labelColors?.[index] ?? {};
				const color = ["line", "radar"].includes(type) ? colors.borderColor : colors.backgroundColor;
				const swatch = make(indicatorClass);
				if (typeof color === "string") swatch.style.backgroundColor = color;
				row.append(swatch);
				if (customLabel) row.append(make(itemLabelClass, (tooltip.body?.[index]?.lines ?? []).join(" ")));
				else {
					const name = radial.includes(type) ? point.label : point.dataset?.label ?? point.label;
					if (name) row.append(make(itemLabelClass, name));
					row.append(make(itemValueClass, point.formattedValue));
				}
				nodes.push(row);
			});
			element.replaceChildren(...nodes);
			element.hidden = false;
			const canvas = instance.canvas;
			const container = element.offsetParent ?? canvas.parentElement;
			const width = element.offsetWidth;
			const maxLeft = Math.max(0, (container?.clientWidth ?? width) - width);
			const left = Math.min(Math.max(canvas.offsetLeft + tooltip.caretX - width / 2, 0), maxLeft);
			let top = canvas.offsetTop + tooltip.caretY - element.offsetHeight - 8;
			if (top < 0) top = canvas.offsetTop + tooltip.caretY + 8;
			element.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
		},
		destroy() {
			destroyed = true;
			if (onThemeChange) {
				window.removeEventListener("rz:theme-change", onThemeChange);
				onThemeChange = null;
			}
			if (chart) {
				chart.destroy();
				chart = null;
			}
		}
	};
}
// src/js/lib/components/rzHighlighter.js
function rzHighlighter() {
	let destroyed = false;
	return {
		annotation: null,
		resizeObserver: null,
		intersectionObserver: null,
		rafId: 0,
		hasShown: false,
		config: null,
		init() {
			this.config = this.readConfig();
			const assets = this.parseAssets(this.$el.dataset.assets);
			const nonce = this.$el.dataset.nonce;
			rizzyRequire(assets, {
				success: () => {
					if (!destroyed) this.start();
				},
				error: () => {
					console.error("Failed to load assets for rzHighlighter.");
				}
			}, nonce);
		},
		destroy() {
			destroyed = true;
			this.cleanup();
		},
		readConfig() {
			const dataset = this.$el.dataset ?? {};
			return {
				action: dataset.action || "highlight",
				color: dataset.color || "#ffd1dc",
				strokeWidth: this.toNumber(dataset.strokeWidth, 1.5),
				animationDuration: this.toInteger(dataset.animationDuration, 600),
				iterations: this.toInteger(dataset.iterations, 2),
				padding: this.toInteger(dataset.padding, 2),
				multiline: this.toBool(dataset.multiline, true),
				startOnView: this.toBool(dataset.startOnView, false),
				viewMargin: dataset.viewMargin || "-10%"
			};
		},
		parseAssets(value) {
			if (!value) return [];
			try {
				const parsed = JSON.parse(value);
				return Array.isArray(parsed) ? parsed : [];
			} catch {
				return [];
			}
		},
		start() {
			if (destroyed) return;
			if (this.config.startOnView) {
				this.observeViewport();
				return;
			}
			this.showAnnotation();
		},
		observeViewport() {
			const target = this.$refs.target;
			if (!target || typeof IntersectionObserver === "undefined") {
				this.showAnnotation();
				return;
			}
			this.intersectionObserver = new IntersectionObserver((entries) => {
				if (!entries.some((entry) => entry.isIntersecting) || this.hasShown) return;
				this.showAnnotation();
				this.intersectionObserver?.disconnect();
				this.intersectionObserver = null;
			}, { rootMargin: this.config.viewMargin });
			this.intersectionObserver.observe(target);
		},
		showAnnotation() {
			const target = this.$refs.target;
			const annotate = window.RoughNotation?.annotate;
			if (!target || typeof annotate !== "function") return;
			if (!this.annotation) this.annotation = annotate(target, {
				type: this.config.action,
				color: this.config.color,
				strokeWidth: this.config.strokeWidth,
				animationDuration: this.config.animationDuration,
				iterations: this.config.iterations,
				padding: this.config.padding,
				multiline: this.config.multiline
			});
			this.annotation.show();
			this.hasShown = true;
			this.observeResize();
		},
		observeResize() {
			const target = this.$refs.target;
			if (!target || typeof ResizeObserver === "undefined" || this.resizeObserver) return;
			this.resizeObserver = new ResizeObserver(() => {
				this.scheduleRefresh();
			});
			this.resizeObserver.observe(target);
			this.resizeObserver.observe(document.body);
		},
		scheduleRefresh() {
			if (this.rafId) cancelAnimationFrame(this.rafId);
			this.rafId = requestAnimationFrame(() => {
				this.refreshAnnotation();
			});
		},
		refreshAnnotation() {
			if (!this.hasShown || !this.annotation) return;
			this.annotation.hide();
			this.annotation.show();
		},
		removeAnnotation() {
			if (!this.annotation) return;
			this.annotation.remove();
			this.annotation = null;
		},
		cleanup() {
			if (this.rafId) {
				cancelAnimationFrame(this.rafId);
				this.rafId = 0;
			}
			this.resizeObserver?.disconnect();
			this.intersectionObserver?.disconnect();
			this.resizeObserver = null;
			this.intersectionObserver = null;
			this.removeAnnotation();
		},
		toBool(value, fallback) {
			if (value === "true") return true;
			if (value === "false") return false;
			return fallback;
		},
		toInteger(value, fallback) {
			const parsed = Number.parseInt(value, 10);
			return Number.isNaN(parsed) ? fallback : parsed;
		},
		toNumber(value, fallback) {
			const parsed = Number.parseFloat(value);
			return Number.isNaN(parsed) ? fallback : parsed;
		}
	};
}
// src/js/lib/components/rzNumberTicker.js
function rzNumberTicker() {
	return {
		targetValue: 0,
		startValue: 0,
		currentValue: 0,
		destinationValue: 0,
		direction: "up",
		delayMs: 0,
		decimalPlaces: 0,
		culture: "",
		useGrouping: true,
		triggerOnView: true,
		animateOnce: true,
		disableAnimation: false,
		hasAnimated: false,
		observer: null,
		rafId: null,
		delayTimer: null,
		animationStartTimestamp: 0,
		animationStartValue: 0,
		animationDurationMs: 1200,
		init() {
			this.configure();
			if (this.disableAnimation || this.targetValue === this.startValue || !this.canSafelyAnimate()) {
				this.setDisplay(this.destinationValue);
				return;
			}
			if (this.triggerOnView) {
				this.observe();
				return;
			}
			this.startAnimation();
		},
		configure() {
			const dataset = this.$el.dataset;
			this.targetValue = this.parseNumber(dataset.value, 0);
			this.startValue = this.parseNumber(dataset.startValue, 0);
			this.direction = (dataset.direction || "up").toLowerCase() === "down" ? "down" : "up";
			this.delayMs = Math.max(0, this.parseNumber(dataset.delay, 0) * 1e3);
			this.decimalPlaces = Math.max(0, this.parseInteger(dataset.decimalPlaces, 0));
			this.culture = (dataset.culture || "").trim();
			this.useGrouping = this.parseBoolean(dataset.useGrouping, true);
			this.triggerOnView = this.parseBoolean(dataset.triggerOnView, true);
			this.animateOnce = this.parseBoolean(dataset.animateOnce, true);
			this.disableAnimation = this.parseBoolean(dataset.disableAnimation, false);
			this.currentValue = this.direction === "down" ? this.targetValue : this.startValue;
			this.destinationValue = this.direction === "down" ? this.startValue : this.targetValue;
			const distance = Math.abs(this.destinationValue - this.currentValue);
			this.animationDurationMs = this.resolveDuration(distance);
		},
		observe() {
			if (typeof IntersectionObserver !== "function") {
				this.startAnimation();
				return;
			}
			this.observer = new IntersectionObserver((entries) => {
				this.handleIntersect(entries);
			}, { threshold: .1 });
			this.observer.observe(this.$el);
		},
		handleIntersect(entries) {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				if (this.animateOnce && this.hasAnimated) return;
				this.startAnimation();
				if (this.animateOnce && this.observer) {
					this.observer.disconnect();
					this.observer = null;
				}
				return;
			}
		},
		startAnimation() {
			this.cleanupAnimation();
			this.currentValue = this.direction === "down" ? this.targetValue : this.startValue;
			this.animationStartValue = this.currentValue;
			this.animationStartTimestamp = 0;
			this.setDisplay(this.currentValue);
			this.delayTimer = window.setTimeout(() => {
				this.delayTimer = null;
				this.rafId = window.requestAnimationFrame((timestamp) => this.tick(timestamp));
			}, this.delayMs);
		},
		tick(timestamp) {
			if (this.animationStartTimestamp === 0) this.animationStartTimestamp = timestamp;
			const elapsed = Math.max(0, timestamp - this.animationStartTimestamp);
			const progress = Math.min(1, elapsed / this.animationDurationMs);
			const easedProgress = this.easeOutCubic(progress);
			const nextValue = this.interpolate(this.animationStartValue, this.destinationValue, easedProgress);
			this.currentValue = this.clampToDirection(nextValue);
			this.setDisplay(this.currentValue);
			if (progress >= 1) {
				this.complete();
				return;
			}
			this.rafId = window.requestAnimationFrame((nextTimestamp) => this.tick(nextTimestamp));
		},
		formatNumber(value) {
			const rounded = Number(value.toFixed(this.decimalPlaces));
			const format = (locale) => new Intl.NumberFormat(locale, {
				minimumFractionDigits: this.decimalPlaces,
				maximumFractionDigits: this.decimalPlaces,
				useGrouping: this.useGrouping
			}).format(rounded);
			try {
				if (this.culture) return format(this.culture);
			} catch (_) {}
			try {
				if (navigator.language) return format(navigator.language);
			} catch (_) {}
			return format("en-US");
		},
		setDisplay(value) {
			if (this.$refs.value) this.$refs.value.textContent = this.formatNumber(value);
		},
		complete() {
			this.currentValue = this.destinationValue;
			this.hasAnimated = true;
			this.setDisplay(this.destinationValue);
			this.cleanupAnimation();
		},
		cleanupAnimation() {
			if (this.delayTimer !== null) {
				window.clearTimeout(this.delayTimer);
				this.delayTimer = null;
			}
			if (this.rafId !== null) {
				window.cancelAnimationFrame(this.rafId);
				this.rafId = null;
			}
		},
		destroy() {
			this.cleanup();
		},
		cleanup() {
			this.cleanupAnimation();
			if (this.observer) {
				this.observer.disconnect();
				this.observer = null;
			}
		},
		canSafelyAnimate() {
			const inSafeRange = (value) => Number.isFinite(value) && Math.abs(value) <= Number.MAX_SAFE_INTEGER;
			return inSafeRange(this.startValue) && inSafeRange(this.targetValue);
		},
		resolveDuration(distance) {
			if (distance < 10) return 700;
			if (distance < 100) return 900;
			if (distance < 1e3) return 1200;
			return 1500;
		},
		interpolate(from, to, progress) {
			return from + (to - from) * progress;
		},
		clampToDirection(value) {
			if (this.direction === "down") return Math.max(this.destinationValue, value);
			return Math.min(this.destinationValue, value);
		},
		easeOutCubic(progress) {
			return 1 - Math.pow(1 - progress, 3);
		},
		parseNumber(value, fallback) {
			const parsed = Number(value);
			return Number.isFinite(parsed) ? parsed : fallback;
		},
		parseInteger(value, fallback) {
			const parsed = Number.parseInt(value, 10);
			return Number.isFinite(parsed) ? parsed : fallback;
		},
		parseBoolean(value, fallback) {
			if (typeof value !== "string") return fallback;
			if (value.toLowerCase() === "true") return true;
			if (value.toLowerCase() === "false") return false;
			return fallback;
		}
	};
}
// src/js/lib/components/rzShineBorder.js
function rzShineBorder() {
	return {
		computedStyle: {},
		init() {
			const dataset = this.$el.dataset;
			const borderWidth = Math.max(this.parseNumber(dataset.borderWidth, 1), 0);
			const duration = this.parseNumber(dataset.duration, 14) > 0 ? this.parseNumber(dataset.duration, 14) : 14;
			const shineColor = typeof dataset.shineColor === "string" ? dataset.shineColor.trim() : "";
			const shineColors = this.parseJson(dataset.shineColors, []).filter((value) => typeof value === "string").map((value) => value.trim()).filter((value) => value.length > 0);
			const gradientColors = shineColors.length > 0 ? shineColors.join(",") : shineColor.length > 0 ? shineColor : ["var(--color-border)", "color-mix(in oklab, var(--color-border) 75%, transparent)"].join(",");
			this.computedStyle = {
				"--border-width": `${borderWidth}px`,
				"--duration": `${duration}s`,
				"background-image": `radial-gradient(transparent,transparent,${gradientColors},transparent,transparent)`,
				"background-size": "300% 300%",
				mask: "linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0)",
				"-webkit-mask": "linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0)",
				"-webkit-mask-composite": "xor",
				"mask-composite": "exclude",
				padding: "var(--border-width)"
			};
		},
		parseNumber(value, fallback) {
			const parsed = Number(value);
			return Number.isFinite(parsed) ? parsed : fallback;
		},
		parseJson(value, fallback) {
			if (typeof value !== "string" || value.length === 0) return fallback;
			try {
				const parsed = JSON.parse(value);
				return Array.isArray(parsed) ? parsed : fallback;
			} catch {
				return fallback;
			}
		}
	};
}
// src/js/lib/components/rzTypingAnimation.js
function rzTypingAnimation() {
	return {
		config: null,
		words: [],
		segmentedWords: [],
		displayText: "",
		currentWordIndex: 0,
		currentCharIndex: 0,
		phase: "typing",
		started: false,
		completed: false,
		cursorVisible: false,
		cursorChar: "|",
		cursorBlinkClass: "",
		timerId: null,
		observer: null,
		supportsIntersectionObserver: typeof window !== "undefined" && typeof window.IntersectionObserver !== "undefined",
		init() {
			this.readConfig();
			this.resolveWords();
			this.updateCursorState();
			if (this.words.length === 0) {
				this.complete();
				return;
			}
			this.observeIfNeeded();
		},
		readConfig() {
			try {
				const serialized = this.$el.dataset.config || "{}";
				const parsed = JSON.parse(serialized);
				const typeSpeed = this.clampPositive(parsed.typeSpeed ?? parsed.duration ?? 100);
				const deleteSpeed = this.clampPositive(parsed.deleteSpeed ?? Math.max(Math.floor(typeSpeed / 2), 1));
				this.config = {
					words: Array.isArray(parsed.words) ? parsed.words : null,
					duration: this.clampPositive(parsed.duration ?? 100),
					typeSpeed,
					deleteSpeed,
					delay: this.clampZeroOrGreater(parsed.delay ?? 0),
					pauseDelay: this.clampZeroOrGreater(parsed.pauseDelay ?? 1e3),
					loop: Boolean(parsed.loop),
					startOnView: parsed.startOnView !== false,
					showCursor: parsed.showCursor !== false,
					blinkCursor: parsed.blinkCursor !== false,
					cursorStyle: parsed.cursorStyle || "line"
				};
			} catch {
				this.config = {
					words: null,
					duration: 100,
					typeSpeed: 100,
					deleteSpeed: 50,
					delay: 0,
					pauseDelay: 1e3,
					loop: false,
					startOnView: true,
					showCursor: true,
					blinkCursor: true,
					cursorStyle: "line"
				};
			}
			this.cursorChar = this.getCursorChar(this.config.cursorStyle);
			this.cursorBlinkClass = this.config.blinkCursor ? "animate-blink-cursor" : "";
		},
		resolveWords() {
			const explicitWords = Array.isArray(this.config.words) ? this.config.words.filter((word) => typeof word === "string") : [];
			if (explicitWords.length > 0) this.words = explicitWords;
			else if (this.$refs.source) {
				const sourceText = (this.$refs.source.textContent || "").trim();
				this.words = sourceText ? [sourceText] : [];
			} else this.words = [];
			this.segmentedWords = this.words.map((word) => this.segmentText(word));
		},
		observeIfNeeded() {
			if (!this.config.startOnView || !this.supportsIntersectionObserver) {
				this.start();
				return;
			}
			this.observer = new IntersectionObserver((entries) => {
				const entry = entries[0];
				if (!entry || !entry.isIntersecting) return;
				this.start();
				if (this.observer) {
					this.observer.disconnect();
					this.observer = null;
				}
			}, { threshold: .3 });
			this.observer.observe(this.$el);
		},
		start() {
			if (this.started) return;
			this.started = true;
			this.updateCursorState();
			this.scheduleTick(this.config.delay);
		},
		scheduleTick(delay) {
			this.clearTimer();
			this.timerId = window.setTimeout(() => {
				this.tick();
			}, delay);
		},
		tick() {
			if (this.completed || this.words.length === 0) {
				this.complete();
				return;
			}
			if (this.phase === "typing") {
				this.typeNextCharacter();
				return;
			}
			if (this.phase === "pause") {
				this.pauseBeforeDelete();
				return;
			}
			this.deletePreviousCharacter();
		},
		typeNextCharacter() {
			const graphemes = this.segmentedWords[this.currentWordIndex] || [];
			const hasMultipleWords = this.words.length > 1;
			if (this.currentCharIndex < graphemes.length) {
				this.currentCharIndex += 1;
				this.displayText = graphemes.slice(0, this.currentCharIndex).join("");
				this.updateCursorState();
				this.scheduleTick(this.config.typeSpeed);
				return;
			}
			const isLastWord = this.currentWordIndex === this.words.length - 1;
			if (!this.config.loop && isLastWord) {
				this.complete();
				return;
			}
			if (hasMultipleWords || this.config.loop) {
				this.phase = "pause";
				this.scheduleTick(this.config.pauseDelay);
			}
		},
		pauseBeforeDelete() {
			this.phase = "deleting";
			this.scheduleTick(this.config.deleteSpeed);
		},
		deletePreviousCharacter() {
			const graphemes = this.segmentedWords[this.currentWordIndex] || [];
			if (this.currentCharIndex > 0) {
				this.currentCharIndex -= 1;
				this.displayText = graphemes.slice(0, this.currentCharIndex).join("");
				this.updateCursorState();
				this.scheduleTick(this.config.deleteSpeed);
				return;
			}
			this.currentWordIndex = (this.currentWordIndex + 1) % this.words.length;
			this.phase = "typing";
			this.scheduleTick(this.config.typeSpeed);
		},
		complete() {
			this.completed = true;
			this.clearTimer();
			this.updateCursorState();
		},
		updateCursorState() {
			this.cursorVisible = Boolean(this.config?.showCursor) && !this.completed && this.words.length > 0;
		},
		segmentText(value) {
			if (typeof Intl !== "undefined" && Intl.Segmenter) {
				const segmenter = new Intl.Segmenter(void 0, { granularity: "grapheme" });
				return Array.from(segmenter.segment(value), (segment) => segment.segment);
			}
			return Array.from(value);
		},
		clampPositive(value) {
			const number = Number(value);
			if (!Number.isFinite(number)) return 1;
			return Math.max(Math.round(number), 1);
		},
		clampZeroOrGreater(value) {
			const number = Number(value);
			if (!Number.isFinite(number)) return 0;
			return Math.max(Math.round(number), 0);
		},
		getCursorChar(style) {
			if (style === "block") return "▌";
			if (style === "underscore") return "_";
			return "|";
		},
		clearTimer() {
			if (this.timerId !== null) {
				window.clearTimeout(this.timerId);
				this.timerId = null;
			}
		},
		destroy() {
			this.clearTimer();
			if (this.observer) {
				this.observer.disconnect();
				this.observer = null;
			}
		}
	};
}
// src/js/lib/components/rzCodeBlockCopyButton.js
/**
* Copy button for a code block (shadcn/ui Code Block). Copies the button's `data-copy-value`, or the
* text of the nearest code block's code: one line per `[data-slot=code-block-line]` when the code is
* split into lines, otherwise the `<code>` element's text. After a successful copy the button gets
* `data-copied` (which swaps the icon through CSS), its label changes to the copied label, and the
* live region next to it announces the copy, until the feedback duration ends.
*/
function rzCodeBlockCopyButton() {
	let button = null;
	let timer = null;
	let destroyed = false;
	const onClick = () => {
		copyText();
	};
	async function copyText() {
		const text = textToCopy();
		if (!text) return;
		try {
			if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
			await navigator.clipboard.writeText(text);
		} catch (error) {
			if (fallbackCopy(text)) return succeed(text);
			button.dispatchEvent(new CustomEvent("rz:code-block:copy-failed", {
				bubbles: true,
				detail: {
					id: button.id || null,
					reason: error?.message || "copy-failed"
				}
			}));
			return;
		}
		succeed(text);
	}
	function succeed(text) {
		if (destroyed) return;
		setCopied(true);
		button.dispatchEvent(new CustomEvent("rz:code-block:copy", {
			bubbles: true,
			detail: {
				id: button.id || null,
				length: text.length
			}
		}));
		clearTimeout(timer);
		timer = setTimeout(() => setCopied(false), Number(button.dataset.feedbackDuration) || 2e3);
	}
	function fallbackCopy(text) {
		const area = document.createElement("textarea");
		area.value = text;
		area.setAttribute("readonly", "");
		area.style.position = "fixed";
		area.style.top = "0";
		area.style.left = "-9999px";
		document.body.appendChild(area);
		area.select();
		let copied = false;
		try {
			copied = document.execCommand("copy");
		} catch {
			copied = false;
		}
		area.remove();
		button.focus({ preventScroll: true });
		return copied;
	}
	function textToCopy() {
		if (button.dataset.copyValue) return button.dataset.copyValue;
		const code = button.closest("[data-slot=\"code-block\"]")?.querySelector("[data-slot=\"code-block-code\"]");
		if (!code) return "";
		const lines = Array.from(code.querySelectorAll("[data-slot=\"code-block-line-content\"]")).filter((line) => line.closest("[data-slot=\"code-block-code\"]") === code);
		if (lines.length) return lines.map((line) => line.textContent.replace(/\n$/, "")).join("\n");
		return code.textContent ?? "";
	}
	function setCopied(copied) {
		const status = button.nextElementSibling?.hasAttribute("data-code-block-copy-status") ? button.nextElementSibling : null;
		if (copied) button.dataset.copied = "";
		else delete button.dataset.copied;
		const label = copied ? button.dataset.copiedLabel : button.dataset.copyLabel;
		if (label) button.setAttribute("aria-label", label);
		if (status) status.textContent = copied ? button.dataset.copiedLabel || "" : "";
	}
	return {
		init() {
			button = this.$el;
			button.addEventListener("click", onClick);
		},
		destroy() {
			destroyed = true;
			clearTimeout(timer);
			button?.removeEventListener("click", onClick);
		}
	};
}
// src/js/lib/components/rzMessageScroller.js
var AUTOSCROLL_FLAG_MS = 180;
var RELEASE_KEYS = /* @__PURE__ */ new Set([
	"ArrowDown",
	"ArrowUp",
	"End",
	"Home",
	"PageDown",
	"PageUp",
	" "
]);
/**
* Message scroller (shadcn/ui Message Scroller, @shadcn/react/message-scroller). A scrolling transcript
* that opens at its end (or start, or the last anchor), follows new content while the reader is at
* the bottom when `data-auto-scroll` is on, stops following as soon as the reader scrolls, wheels,
* touches or presses a scrolling key, and lines a newly added anchor item (usually the user's own
* message) up under the top edge with a peek of the previous message. Rows prepended above the
* reading position (an htmx "load older" swap) keep the reader where they were.
*
* Modes: `following` (pinned to the end), `free` (the reader scrolls), `anchored` (an anchor was lined
* up; new content grows below it without moving it) and `settling` (after `scrollToMessage`).
*/
function rzMessageScroller() {
	let root = null;
	let viewport = null;
	let content = null;
	let spacer = null;
	let mode = "free";
	let listeners = [];
	let resizeObserver = null;
	let mutationObserver = null;
	let frame = 0;
	let autoscrollTimer = null;
	let lastScrollTop = 0;
	let positioned = false;
	let reading = null;
	let anchorTarget = null;
	let destroyed = false;
	const listen = (target, type, handler, options) => {
		target.addEventListener(type, handler, options);
		listeners.push(() => target.removeEventListener(type, handler, options));
	};
	const owned = (el) => el.closest("[x-data=\"rzMessageScroller\"]") === root;
	const num = (value, fallback) => {
		const parsed = Number.parseFloat(value);
		return Number.isFinite(parsed) ? parsed : fallback;
	};
	return {
		/** Whether the transcript can scroll toward its start (read-only). */
		canScrollStart: false,
		/** Whether the transcript can scroll toward its end; false while following new content (read-only). */
		canScrollEnd: false,
		init() {
			root = this.$el;
			viewport = Array.from(root.querySelectorAll("[data-message-scroller-viewport]")).find(owned) ?? null;
			content = viewport ? Array.from(viewport.querySelectorAll("[data-message-scroller-content]")).find(owned) ?? null : null;
			if (!viewport || !content) return;
			spacer = Array.from(content.children).find((el) => el.hasAttribute("data-message-scroller-spacer")) ?? null;
			mode = this.autoScroll() ? "following" : "free";
			listen(viewport, "scroll", () => this.onScroll(), { passive: true });
			listen(viewport, "wheel", () => this.release(), { passive: true });
			listen(viewport, "touchmove", () => this.release(), { passive: true });
			listen(viewport, "keydown", (event) => {
				if (RELEASE_KEYS.has(event.key)) this.release();
			});
			listen(root, "click", (event) => this.onButtonClick(event));
			resizeObserver = new ResizeObserver(() => this.schedule());
			resizeObserver.observe(viewport);
			resizeObserver.observe(content);
			mutationObserver = new MutationObserver((records) => this.onMutations(records));
			mutationObserver.observe(content, { childList: true });
			this.$nextTick(() => this.layout());
		},
		destroy() {
			destroyed = true;
			cancelAnimationFrame(frame);
			clearTimeout(autoscrollTimer);
			resizeObserver?.disconnect();
			mutationObserver?.disconnect();
			listeners.forEach((remove) => remove());
			listeners = [];
		},
		/** Scrolls to the end of the transcript and, with auto-scroll on, follows new content again. */
		scrollToEnd(behavior = "auto") {
			if (!viewport) return false;
			anchorTarget = null;
			if (this.autoScroll()) mode = "following";
			this.setSpacer(0);
			this.flagAutoscrolling();
			this.scrollTo(this.maxScroll(), behavior);
			return true;
		},
		/** Scrolls to the start of the transcript. */
		scrollToStart(behavior = "auto") {
			if (!viewport) return false;
			mode = "free";
			anchorTarget = null;
			this.scrollTo(0, behavior);
			return true;
		},
		/** Scrolls the item with the given `MessageId` to the top of the viewport. */
		scrollToMessage(messageId, behavior = "auto") {
			const item = this.items().find((el) => el.dataset.messageId === String(messageId));
			if (!item) return false;
			mode = "settling";
			anchorTarget = null;
			this.scrollTo(this.itemTop(item) - this.scrollMargin(), behavior);
			return true;
		},
		schedule() {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => this.layout());
		},
		layout() {
			if (destroyed || !viewport) return;
			if (!positioned) {
				if (!this.items().length) this.setPending(false);
				else {
					positioned = true;
					this.applyDefaultPosition();
					this.setPending(false);
				}
			} else if (anchorTarget && mode === "anchored") this.alignAnchor(anchorTarget, "auto");
			else if (mode === "following") this.scrollTo(this.maxScroll(), "auto");
			this.trimSpacer();
			this.updateScrollable();
			this.recordReading();
		},
		applyDefaultPosition() {
			const position = root.dataset.defaultScrollPosition || "end";
			if (position === "start") {
				this.scrollTo(0, "auto");
				return;
			}
			if (position === "last-anchor") {
				const anchors = this.items().filter((el) => el.dataset.scrollAnchor === "true");
				const last = anchors[anchors.length - 1];
				if (last && this.contentBottom() - this.itemTop(last) > viewport.clientHeight) {
					mode = "anchored";
					anchorTarget = last;
					this.alignAnchor(last, "auto");
					return;
				}
			}
			this.scrollToEnd("auto");
		},
		onMutations(records) {
			if (spacer && spacer.parentElement === content && spacer !== content.lastElementChild) content.appendChild(spacer);
			const added = records.flatMap((record) => Array.from(record.addedNodes)).filter((node) => node.nodeType === 1 && node.hasAttribute?.("data-message-scroller-item"));
			if (positioned && added.length) {
				if (reading?.el?.isConnected && added.some((node) => node.compareDocumentPosition(reading.el) & Node.DOCUMENT_POSITION_FOLLOWING) && root.dataset.preserveScrollOnPrepend !== "false" && mode !== "following") {
					const offset = this.itemTop(reading.el) - viewport.scrollTop;
					viewport.scrollTop += offset - reading.offset;
				}
				const anchors = added.filter((node) => node.dataset.scrollAnchor === "true");
				if (mode === "following" && this.autoScroll()) {
					if (anchors.length === 1) {
						mode = "anchored";
						anchorTarget = anchors[0];
					} else if (anchors.length > 1) anchorTarget = null;
				}
			}
			this.schedule();
		},
		alignAnchor(item, behavior) {
			const target = Math.max(0, this.itemTop(item) - this.scrollMargin() - this.peek());
			const needed = target + viewport.clientHeight - this.contentBottom();
			this.setSpacer(Math.max(0, needed));
			this.scrollTo(target, behavior);
		},
		trimSpacer() {
			if (!spacer || spacer.hidden) return;
			if (mode === "anchored" && anchorTarget) return;
			const needed = viewport.scrollTop + viewport.clientHeight - this.contentBottom();
			this.setSpacer(Math.max(0, Math.min(this.spacerHeight(), needed)));
		},
		setSpacer(height) {
			if (!spacer) return;
			const rounded = Math.round(height);
			spacer.hidden = rounded <= 0;
			spacer.style.height = rounded > 0 ? `${rounded}px` : "";
		},
		spacerHeight() {
			return spacer && !spacer.hidden ? spacer.offsetHeight : 0;
		},
		onScroll() {
			const top = viewport.scrollTop;
			const movedUp = top < lastScrollTop - .5;
			lastScrollTop = top;
			const threshold = this.threshold();
			const atEnd = this.maxScroll() - top <= threshold;
			if (movedUp && mode === "following" && !root.hasAttribute("data-autoscrolling") && !atEnd) mode = "free";
			if (atEnd && this.autoScroll() && mode === "free") mode = "following";
			this.trimSpacer();
			this.updateScrollable();
			this.recordReading();
		},
		release() {
			if (mode !== "free") {
				mode = "free";
				anchorTarget = null;
				this.updateScrollable();
			}
		},
		updateScrollable() {
			const threshold = this.threshold();
			const start = viewport.scrollTop > threshold;
			const end = mode !== "following" && this.contentBottom() - viewport.scrollTop - viewport.clientHeight > threshold;
			const value = [start ? "start" : "", end ? "end" : ""].filter(Boolean).join(" ");
			[root, viewport].forEach((el) => {
				if (value) el.dataset.scrollable = value;
				else delete el.dataset.scrollable;
			});
			this.buttons().forEach((button) => {
				const active = button.dataset.direction === "start" ? start : end;
				button.dataset.active = String(active);
				button.inert = !active;
				button.tabIndex = active ? 0 : -1;
			});
			if (start !== this.canScrollStart || end !== this.canScrollEnd) {
				this.canScrollStart = start;
				this.canScrollEnd = end;
				root.dispatchEvent(new CustomEvent("rz:message-scroller:scrollable-change", {
					bubbles: true,
					detail: {
						id: root.id || null,
						start,
						end
					}
				}));
			}
		},
		recordReading() {
			const top = viewport.scrollTop;
			const row = this.items().find((el) => this.itemTop(el) + el.offsetHeight > top);
			reading = row ? {
				el: row,
				offset: this.itemTop(row) - top
			} : null;
		},
		onButtonClick(event) {
			const button = event.target.closest?.("[data-message-scroller-button]");
			if (!button || !owned(button) || event.defaultPrevented) return;
			const behavior = button.dataset.behavior || "smooth";
			button.blur();
			if (button.dataset.direction === "start") this.scrollToStart(behavior);
			else this.scrollToEnd(behavior);
		},
		scrollTo(top, behavior) {
			const target = Math.max(0, Math.min(top, this.maxScroll()));
			if (Math.abs(viewport.scrollTop - target) <= .5) {
				viewport.scrollTop = target;
				return;
			}
			viewport.scrollTo({
				top: target,
				behavior
			});
			lastScrollTop = behavior === "smooth" ? lastScrollTop : viewport.scrollTop;
		},
		flagAutoscrolling() {
			[root, viewport].forEach((el) => {
				el.dataset.autoscrolling = "";
			});
			clearTimeout(autoscrollTimer);
			autoscrollTimer = setTimeout(() => {
				[root, viewport].forEach((el) => {
					delete el.dataset.autoscrolling;
				});
			}, AUTOSCROLL_FLAG_MS);
		},
		setPending(pending) {
			[root, viewport].forEach((el) => {
				if (pending) el.dataset.pendingScroll = "";
				else delete el.dataset.pendingScroll;
			});
		},
		items() {
			return Array.from(content.children).filter((el) => el.hasAttribute("data-message-scroller-item"));
		},
		buttons() {
			return Array.from(root.querySelectorAll("[data-message-scroller-button]")).filter(owned);
		},
		itemTop(item) {
			return item.getBoundingClientRect().top - viewport.getBoundingClientRect().top + viewport.scrollTop;
		},
		contentBottom() {
			const rect = content.getBoundingClientRect();
			const viewportTop = viewport.getBoundingClientRect().top;
			return rect.bottom - viewportTop + viewport.scrollTop - this.spacerHeight();
		},
		maxScroll() {
			return Math.max(0, viewport.scrollHeight - viewport.clientHeight);
		},
		autoScroll() {
			return root.dataset.autoScroll === "true";
		},
		threshold() {
			return num(root.dataset.scrollEdgeThreshold, 8);
		},
		peek() {
			return num(root.dataset.scrollPreviousItemPeek, 64);
		},
		scrollMargin() {
			return num(root.dataset.scrollMargin, 0);
		}
	};
}
export { rzCarousel, rzChart, rzCodeBlockCopyButton, rzHighlighter, rzMessageScroller, rzNumberTicker, rzShineBorder, rzTypingAnimation };

//# sourceMappingURL=content-visual-runtime-BcHllXTF.js.map