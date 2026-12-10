import { t as createRovingFocusGroup } from "./rovingFocusGroup-C7pkTXW2.js";
// src/js/lib/components/accordionItem.js
function accordionItem() {
	return {
		open: false,
		sectionId: "",
		expandedClass: "",
		/**
		* Executes the `init` operation.
		* @returns {any} Returns the result of `init` when applicable.
		*/
		init() {
			this.open = this.$el.dataset.isOpen === "true";
			this.sectionId = this.$el.dataset.sectionId;
			this.expandedClass = this.$el.dataset.expandedClass;
			const self = this;
			if (typeof this.selected !== "undefined" && typeof this.allowMultiple !== "undefined") this.$watch("selected", (value) => {
				if (value !== self.sectionId && !self.allowMultiple) self.open = false;
			});
			else console.warn("accordionItem: Could not find 'selected' or 'allowMultiple' in parent scope for $watch.");
		},
		/**
		* Executes the `destroy` operation.
		* @returns {any} Returns the result of `destroy` when applicable.
		*/
		destroy() {},
		toggle() {
			this.selected = this.sectionId;
			this.open = !this.open;
		},
		getExpandedCss() {
			return this.open ? this.expandedClass : "";
		},
		getAriaExpanded() {
			return this.open ? "true" : "false";
		},
		getDataState() {
			return this.open ? "open" : "closed";
		},
		handleKeydown(event) {
			if (!event || ![
				"ArrowDown",
				"ArrowUp",
				"Home",
				"End"
			].includes(event.key)) return;
			const accordion = this.$el.closest("[data-slot=\"accordion\"]");
			const triggers = Array.from(accordion?.querySelectorAll("[data-slot=\"accordion-trigger\"]") ?? []).filter((trigger) => trigger.closest("[data-slot=\"accordion\"]") === accordion).filter((trigger) => !trigger.disabled && trigger.getAttribute("aria-disabled") !== "true");
			if (triggers.length === 0) return;
			const currentIndex = triggers.indexOf(event.currentTarget);
			if (currentIndex === -1) return;
			event.preventDefault();
			let nextIndex = currentIndex;
			if (event.key === "ArrowDown") nextIndex = (currentIndex + 1) % triggers.length;
			else if (event.key === "ArrowUp") nextIndex = (currentIndex - 1 + triggers.length) % triggers.length;
			else if (event.key === "Home") nextIndex = 0;
			else if (event.key === "End") nextIndex = triggers.length - 1;
			triggers[nextIndex]?.focus();
		}
	};
}
// src/js/lib/components/rzAccordion.js
function rzAccordion() {
	return {
		selected: "",
		allowMultiple: false,
		/**
		* Executes the `init` operation.
		* @returns {any} Returns the result of `init` when applicable.
		*/
		init() {
			this.allowMultiple = this.$el.dataset.multiple === "true";
		},
		/**
		* Executes the `destroy` operation.
		* @returns {any} Returns the result of `destroy` when applicable.
		*/
		destroy() {}
	};
}
// src/js/lib/components/rzAlert.js
var fadeOutMs = 100;
function rzAlert() {
	return {
		showAlert: true,
		dataState: "open",
		dismissed: false,
		_timer: null,
		/**
		* Dismisses the alert: fades it out, then hides it. Focus does not move.
		*/
		dismiss() {
			if (!this.showAlert) return;
			this.showAlert = false;
			this.dataState = "closed";
			if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
				this.dismissed = true;
				return;
			}
			this._timer = setTimeout(() => {
				this._timer = null;
				this.dismissed = true;
			}, fadeOutMs);
		},
		destroy() {
			if (this._timer) clearTimeout(this._timer);
			this._timer = null;
		}
	};
}
// src/js/lib/components/rzAspectRatio.js
function rzAspectRatio() {
	return { 
	/**
	* Executes the `init` operation.
	* @returns {any} Returns the result of `init` when applicable.
	*/
init() {
		const ratio = parseFloat(this.$el.dataset.ratio);
		if (!isNaN(ratio) && ratio > 0) {
			const paddingBottom = 100 / ratio + "%";
			this.$el.style.paddingBottom = paddingBottom;
		} else this.$el.style.paddingBottom = "100%";
	} };
}
// src/js/lib/components/rzBackToTop.js
function rzBackToTop() {
	return {
		visible: false,
		threshold: 300,
		_rafPending: false,
		_onScroll: null,
		init() {
			const parsedThreshold = Number(this.$el.dataset.threshold);
			this.threshold = Number.isFinite(parsedThreshold) ? parsedThreshold : 300;
			this._onScroll = () => {
				if (this._rafPending) return;
				this._rafPending = true;
				window.requestAnimationFrame(() => {
					this.visible = window.scrollY > this.threshold;
					this._rafPending = false;
				});
			};
			window.addEventListener("scroll", this._onScroll, { passive: true });
			this._onScroll();
		},
		scrollToTop() {
			const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
			window.scrollTo({
				top: 0,
				behavior
			});
		},
		destroy() {
			if (this._onScroll) window.removeEventListener("scroll", this._onScroll);
		}
	};
}
// src/js/lib/components/rzClipboard.js
function rzClipboard() {
	return {
		value: null,
		targetSelector: null,
		preferValue: false,
		feedbackDuration: 1200,
		useFallback: true,
		disabled: false,
		copied: false,
		timeoutHandle: null,
		get notCopied() {
			return !this.copied;
		},
		init() {
			this.value = this.$el.dataset.copyValue || null;
			this.targetSelector = this.$el.dataset.targetSelector || null;
			this.preferValue = this.$el.dataset.preferValue === "true";
			this.feedbackDuration = parseInt(this.$el.dataset.feedbackDuration, 10) || 1200;
			this.useFallback = this.$el.dataset.useFallback === "true";
			this.disabled = this.$el.dataset.disabled === "true";
		},
		getTextToCopy() {
			if (this.preferValue && this.value) return this.value;
			if (this.targetSelector) {
				const target = document.querySelector(this.targetSelector);
				if (target) return target.value !== void 0 ? target.value : target.textContent;
			}
			return this.value;
		},
		async copy() {
			if (this.disabled) return;
			const text = this.getTextToCopy();
			const cleanText = text ? text.trim() : "";
			if (!cleanText) {
				this.dispatchFailed("empty-text");
				return;
			}
			try {
				if (navigator.clipboard && window.isSecureContext) {
					await navigator.clipboard.writeText(cleanText);
					this.onSuccess(cleanText);
				} else if (this.useFallback) {
					if (this.fallbackCopy(cleanText)) this.onSuccess(cleanText);
					else this.dispatchFailed("clipboard-unavailable");
				} else this.dispatchFailed("clipboard-unavailable");
			} catch (err) {
				this.dispatchFailed("permission-denied", err);
			}
		},
		onSuccess(text) {
			this.copied = true;
			this.$dispatch("rz:copy", {
				id: this.$el.dataset.alpineRoot,
				text
			});
			if (this.timeoutHandle) clearTimeout(this.timeoutHandle);
			this.timeoutHandle = setTimeout(() => {
				this.copied = false;
			}, this.feedbackDuration);
		},
		fallbackCopy(text) {
			const textArea = document.createElement("textarea");
			textArea.value = text;
			textArea.style.position = "fixed";
			textArea.style.left = "-999999px";
			textArea.style.top = "-999999px";
			document.body.appendChild(textArea);
			textArea.focus();
			textArea.select();
			try {
				document.execCommand("copy");
				textArea.remove();
				return true;
			} catch (err) {
				textArea.remove();
				return false;
			}
		},
		dispatchFailed(reason, error = null) {
			this.$dispatch("rz:copy-failed", {
				id: this.$el.dataset.alpineRoot,
				reason,
				error
			});
		}
	};
}
// src/js/lib/components/rzCollapsible.js
function rzCollapsible() {
	return {
		isOpen: false,
		/**
		* Executes the `init` operation.
		* @returns {any} Returns the result of `init` when applicable.
		*/
		init() {
			this.isOpen = this.$el.dataset.defaultOpen === "true";
		},
		/**
		* Executes the `toggle` operation.
		* @returns {any} Returns the result of `toggle` when applicable.
		*/
		toggle() {
			this.isOpen = !this.isOpen;
		},
		/**
		* Executes the `state` operation.
		* @returns {any} Returns the result of `state` when applicable.
		*/
		state() {
			return this.isOpen ? "open" : "closed";
		}
	};
}
// src/js/lib/components/rzDarkModeToggle.js
function rzDarkModeToggle() {
	return {
		get mode() {
			return this.$store.theme.mode;
		},
		get prefersDark() {
			return this.$store.theme.prefersDark;
		},
		get effectiveDark() {
			return this.$store.theme.effectiveDark;
		},
		get isDark() {
			return this.$store.theme.isDark;
		},
		get isLight() {
			return this.$store.theme.isLight;
		},
		setLight() {
			this.$store.theme.setLight();
		},
		setDark() {
			this.$store.theme.setDark();
		},
		setAuto() {
			this.$store.theme.setAuto();
		},
		toggle() {
			this.$store.theme.toggle();
		}
	};
}
// src/js/lib/components/rzFocusFirstInvalid.js
/**
* Focuses the first invalid control of the enclosing form when it initializes (Summit SF-045).
* Controls that hide their native element (Tom Select, visually hidden checkboxes and switches) get
* the first visible focusable element of the same field instead.
*/
function rzFocusFirstInvalid() {
	return { init() {
		const form = this.$el.closest("form");
		if (!form) return;
		this.$nextTick(() => {
			const invalid = form.querySelector("[aria-invalid=\"true\"]");
			if (!(invalid instanceof HTMLElement)) return;
			((isVisible(invalid) ? invalid : visibleControlOf(invalid)) ?? invalid).focus();
		});
	} };
}
function isVisible(element) {
	return typeof element.checkVisibility === "function" ? element.checkVisibility() : element.getClientRects().length > 0;
}
function visibleControlOf(element) {
	return [...(element.closest("[data-slot=\"field\"]") ?? element.parentElement)?.querySelectorAll("input:not([type=hidden]), select, textarea, button, [tabindex=\"0\"]") ?? []].find((candidate) => candidate instanceof HTMLElement && isVisible(candidate)) ?? null;
}
// src/js/lib/components/rzHeading.js
function rzHeading() {
	return {
		observer: null,
		headingId: "",
		/**
		* Executes the `init` operation.
		* @returns {any} Returns the result of `init` when applicable.
		*/
		init() {
			this.headingId = this.$el.dataset.alpineRoot;
			const self = this;
			if (typeof this.setCurrentHeading === "function") {
				const callback = (entries, observer) => {
					entries.forEach((entry) => {
						if (entry.isIntersecting) self.setCurrentHeading(self.headingId);
					});
				};
				const options = { threshold: .5 };
				this.observer = new IntersectionObserver(callback, options);
				this.observer.observe(this.$el);
			}
		},
		/**
		* Executes the `destroy` operation.
		* @returns {any} Returns the result of `destroy` when applicable.
		*/
		destroy() {
			if (this.observer != null) this.observer.disconnect();
		}
	};
}
// src/js/lib/components/rzIndicator.js
function rzIndicator() {
	return {
		visible: false,
		/**
		* Executes the `init` operation.
		* @returns {any} Returns the result of `init` when applicable.
		*/
		init() {
			const colorValue = this.$el.dataset.color;
			if (colorValue) this.$el.style.backgroundColor = colorValue;
			else this.$el.style.backgroundColor = "var(--color-success)";
			if (this.$el.dataset.visible === "true") this.visible = true;
		},
		/**
		* Executes the `notVisible` operation.
		* @returns {any} Returns the result of `notVisible` when applicable.
		*/
		notVisible() {
			return !this.visible;
		},
		/**
		* Executes the `setVisible` operation.
		* @param {any} value Input value for this method.
		* @returns {any} Returns the result of `setVisible` when applicable.
		*/
		setVisible(value) {
			this.visible = value;
		}
	};
}
// src/js/lib/components/rzInputGroupAddon.js
function rzInputGroupAddon() {
	return { 
	/**
	* Executes the `handleClick` operation.
	* @param {any} event Input value for this method.
	* @returns {any} Returns the result of `handleClick` when applicable.
	*/
handleClick(event) {
		if (event.target.closest("button")) return;
		const parent = this.$el.parentElement;
		if (parent) parent.querySelector("input, textarea")?.focus();
	} };
}
// src/js/lib/components/rzPrependInput.js
function rzPrependInput() {
	return {
		prependContainer: null,
		textInput: null,
		/**
		* Executes the `init` operation.
		* @returns {any} Returns the result of `init` when applicable.
		*/
		init() {
			this.prependContainer = this.$refs.prependContainer;
			this.textInput = this.$refs.textInput;
			let self = this;
			setTimeout(() => {
				self.updatePadding();
			}, 50);
			window.addEventListener("resize", this.updatePadding);
		},
		/**
		* Executes the `destroy` operation.
		* @returns {any} Returns the result of `destroy` when applicable.
		*/
		destroy() {
			window.removeEventListener("resize", this.updatePadding);
		},
		/**
		* Executes the `updatePadding` operation.
		* @returns {any} Returns the result of `updatePadding` when applicable.
		*/
		updatePadding() {
			const prependDiv = this.prependContainer;
			const inputElem = this.textInput;
			if (!prependDiv || !inputElem) {
				if (inputElem) inputElem.classList.remove("text-transparent");
				return;
			}
			const leftPadding = prependDiv.offsetWidth + 10;
			inputElem.style.paddingLeft = leftPadding + "px";
			inputElem.classList.remove("text-transparent");
		}
	};
}
// src/js/lib/components/rzProgress.js
function toNumber(raw, fallback) {
	if (raw === null || raw === void 0 || raw === "") return fallback;
	const value = Number(raw);
	return Number.isFinite(value) ? value : fallback;
}
function rzProgress() {
	return {
		value: null,
		min: 0,
		max: 100,
		valueText: null,
		init() {
			const element = this.$el;
			this.min = toNumber(element.dataset.min, 0);
			this.max = toNumber(element.dataset.max, 100);
			this.value = toNumber(element.dataset.value, null);
			this.valueText = element.getAttribute("aria-valuetext");
		},
		/** Whether the progress is unknown (no value). */
		get indeterminate() {
			return this.value === null;
		},
		/** The value as a percentage of the range, clamped to 0–100; 0 when indeterminate. */
		get percentage() {
			if (this.value === null || this.max <= this.min) return 0;
			const percent = (this.value - this.min) / (this.max - this.min) * 100;
			return Math.min(Math.max(percent, 0), 100);
		},
		/** The rounded percentage with a percent sign, for ProgressLabel. */
		get percentLabel() {
			return `${Math.round(this.percentage)}%`;
		},
		/** aria-valuenow: the clamped value, or null (attribute removed) when indeterminate. */
		get valueNow() {
			if (this.value === null) return null;
			return Math.min(Math.max(this.value, this.min), Math.max(this.min, this.max));
		},
		/** data-state: loading, complete or indeterminate. */
		get state() {
			if (this.value === null) return "indeterminate";
			return this.value >= this.max ? "complete" : "loading";
		},
		/** The indicator's style: moved left by the part that is not done (none when indeterminate). */
		indicatorStyle() {
			if (this.value === null) return { translate: "" };
			return { translate: `-${100 - this.percentage}% 0` };
		},
		/**
		* Sets the value. Pass a new (localized) aria-valuetext with it, or leave it out to have
		* assistive technology read the percentage. `null` makes the bar indeterminate.
		* @param {number | null} value
		* @param {string | null} [valueText]
		*/
		setProgress(value, valueText = null) {
			this.value = value === null ? null : toNumber(value, this.value);
			this.valueText = valueText;
		},
		/** Adds `step` (default 1), up to the maximum. An indeterminate bar starts from the minimum. */
		increment(step = 1) {
			const current = this.value === null ? this.min : this.value;
			this.setProgress(Math.min(current + step, this.max));
		},
		/** Subtracts `step` (default 1), down to the minimum. */
		decrement(step = 1) {
			const current = this.value === null ? this.min : this.value;
			this.setProgress(Math.max(current - step, this.min));
		},
		/** Makes the bar indeterminate (progress unknown). */
		setIndeterminate() {
			this.setProgress(null);
		}
	};
}
// src/js/lib/components/rzTabs.js
function rzTabs() {
	let root = null;
	return {
		selectedTab: "",
		_committedTab: "",
		_triggers: [],
		_observer: null,
		/**
		* Initializes tab trigger registration and selects the default or first enabled tab.
		* @returns {void}
		*/
		init() {
			root = this.$el;
			const defaultValue = this.$el.dataset.defaultValue;
			this._observer = new MutationObserver(() => {
				this.refreshTriggers();
				this._ensureSelectedTab();
			});
			this._observer.observe(this.$el, {
				childList: true,
				subtree: true
			});
			this.refreshTriggers();
			if (defaultValue && this._triggers.some((t) => t.dataset.value === defaultValue && !this._isDisabled(t))) this.selectedTab = defaultValue;
			else this.selectedTab = this._enabledTriggers()[0]?.dataset.value ?? "";
			this._committedTab = this.selectedTab;
			this.$watch("selectedTab", (next) => this._onSelectedTabWritten(next));
		},
		/**
		* Applies a write to `selectedTab` from outside the tab set (x-syncprop, Rizzy.$data): a value
		* that is not an enabled tab of this set is rejected and the selection restored; otherwise
		* `rz:tabs-change` is dispatched once, as for a click (CSC-D2, RZUI-066). Activation by click
		* or key has already committed, so for it this is a no-op.
		* @param {string} next The written tab value.
		* @returns {void}
		*/
		_onSelectedTabWritten(next) {
			if (next === this._committedTab) return;
			if (!this._enabledTriggers().some((t) => t.dataset.value === next)) {
				this.selectedTab = this._committedTab;
				return;
			}
			this._committedTab = next;
			(root ?? this.$el).dispatchEvent(new CustomEvent("rz:tabs-change", {
				detail: { value: next },
				bubbles: true,
				composed: true,
				cancelable: true
			}));
		},
		/**
		* Disconnects the mutation observer.
		* @returns {void}
		*/
		destroy() {
			if (this._observer) {
				this._observer.disconnect();
				this._observer = null;
			}
		},
		/**
		* Refreshes trigger registrations from current DOM state.
		* @returns {void}
		*/
		refreshTriggers() {
			const tabsRoot = root ?? this.$el;
			this._triggers = Array.from(tabsRoot.querySelectorAll("[role=\"tab\"]")).filter((trigger) => this._ownsElement(trigger));
		},
		/**
		* Whether `element` belongs to this tab set rather than to a nested one.
		* @param {Element} element
		* @returns {boolean}
		*/
		_ownsElement(element) {
			return element?.closest?.("[x-data=\"rzTabs\"]") === (root ?? this.$el);
		},
		/**
		* Activates an enabled tab trigger.
		* @param {HTMLElement} trigger The tab trigger to activate.
		* @param {boolean} focusTrigger Whether to move focus to the trigger after activation.
		* @returns {void}
		*/
		activateTrigger(trigger, focusTrigger = false) {
			if (!trigger || this._isDisabled(trigger)) return;
			const value = trigger.dataset.value;
			if (!value) return;
			if (this.selectedTab !== value) {
				this.selectedTab = value;
				this._committedTab = value;
				this.$dispatch("rz:tabs-change", { value: this.selectedTab });
			}
			if (focusTrigger) this.$nextTick(() => trigger.focus());
		},
		/**
		* Handles pointer activation on a tab trigger.
		* @param {Event} e The click event.
		* @returns {void}
		*/
		onTriggerClick(e) {
			this.activateTrigger(e.currentTarget, false);
		},
		/**
		* Returns whether a tab value is selected.
		* @param {string} value The tab value.
		* @returns {boolean} True when selected.
		*/
		isSelected(value) {
			return this.selectedTab === value;
		},
		/**
		* Returns Alpine trigger bindings for consumers that bind directly.
		* @returns {object} Trigger attributes.
		*/
		bindTrigger() {
			const value = this.$el.dataset.value;
			const active = this.isSelected(value);
			const disabled = this._isDisabled(this.$el);
			return {
				"aria-selected": String(active),
				"tabindex": active ? "0" : "-1",
				"data-state": active ? "active" : "inactive",
				...disabled && { "disabled": true }
			};
		},
		/**
		* Returns the native disabled attribute value for disabled tabs.
		* @returns {string|null} Disabled attribute value.
		*/
		_attrDisabled() {
			return this._isDisabled(this.$el) ? "true" : null;
		},
		/**
		* Returns the selected state for a tab trigger.
		* @returns {string} The aria-selected value.
		*/
		_attrAriaSelected() {
			return String(this.$el.dataset.value === this.selectedTab && !this._isDisabled(this.$el));
		},
		/**
		* Returns the hidden attribute value for a tab panel.
		* @returns {string|null} Hidden attribute value.
		*/
		_attrHidden() {
			return this.$el.dataset.value === this.selectedTab ? null : "true";
		},
		/**
		* Returns whether a tab panel is hidden from assistive technology.
		* @returns {string} The aria-hidden value.
		*/
		_attrAriaHidden() {
			return String(this.selectedTab !== this.$el.dataset.value);
		},
		/**
		* Returns the active or inactive state for a trigger or panel.
		* @returns {string} The data-state value.
		*/
		_attrDataState() {
			return this.selectedTab === this.$el.dataset.value && !this._isDisabled(this.$el) ? "active" : "inactive";
		},
		/**
		* Returns the roving tabindex value for a trigger or panel.
		* @returns {string} The tabindex value.
		*/
		_attrTabIndex() {
			return this.selectedTab === this.$el.dataset.value && !this._isDisabled(this.$el) ? "0" : "-1";
		},
		/**
		* Handles APG-style automatic tab activation and roving focus for arrow keys.
		* @param {KeyboardEvent} e The keyboard event.
		* @returns {void}
		*/
		onListKeydown(e) {
			if (![
				"ArrowLeft",
				"ArrowRight",
				"ArrowUp",
				"ArrowDown",
				"Home",
				"End"
			].includes(e.key)) return;
			if (e.target?.closest?.("[role=\"tablist\"]") !== e.currentTarget || !this._ownsElement(e.currentTarget)) return;
			const isVertical = e.currentTarget?.getAttribute("aria-orientation") === "vertical";
			if (!(e.key === "Home" || e.key === "End" || isVertical && ["ArrowUp", "ArrowDown"].includes(e.key) || !isVertical && ["ArrowLeft", "ArrowRight"].includes(e.key))) return;
			const availableTriggers = this._enabledTriggers();
			if (availableTriggers.length === 0) return;
			const currentTrigger = this._isDisabled(e.target) || e.target?.getAttribute?.("role") !== "tab" ? availableTriggers.find((t) => t.dataset.value === this.selectedTab) : e.target;
			let activeIndex = availableTriggers.indexOf(currentTrigger);
			if (activeIndex === -1) activeIndex = Math.max(availableTriggers.findIndex((t) => t.dataset.value === this.selectedTab), 0);
			const prevKey = isVertical ? "ArrowUp" : "ArrowLeft";
			const nextKey = isVertical ? "ArrowDown" : "ArrowRight";
			let newIndex = activeIndex;
			switch (e.key) {
				case prevKey:
					newIndex = activeIndex - 1 < 0 ? availableTriggers.length - 1 : activeIndex - 1;
					break;
				case nextKey:
					newIndex = (activeIndex + 1) % availableTriggers.length;
					break;
				case "Home":
					newIndex = 0;
					break;
				case "End": newIndex = availableTriggers.length - 1;
			}
			e.preventDefault();
			this.activateTrigger(availableTriggers[newIndex], true);
		},
		/**
		* Returns enabled tab triggers.
		* @returns {HTMLElement[]} Enabled tab triggers.
		*/
		_enabledTriggers() {
			return this._triggers.filter((t) => !this._isDisabled(t));
		},
		/**
		* Returns whether an element is disabled for tab activation.
		* @param {HTMLElement} element The element to inspect.
		* @returns {boolean} True when disabled.
		*/
		_isDisabled(element) {
			return element?.getAttribute?.("aria-disabled") === "true" || element?.hasAttribute?.("disabled") === true || element?.disabled === true;
		},
		/**
		* Ensures selectedTab still points at an enabled tab after DOM changes.
		* @returns {void}
		*/
		_ensureSelectedTab() {
			if (this.selectedTab && this._triggers.some((t) => t.dataset.value === this.selectedTab && !this._isDisabled(t))) return;
			this.selectedTab = this._enabledTriggers()[0]?.dataset.value ?? "";
			this._committedTab = this.selectedTab;
		}
	};
}
// src/js/lib/components/rzToggle.js
function rzToggle() {
	return {
		pressed: false,
		disabled: false,
		controlled: false,
		/**
		* Executes the `init` operation.
		* @returns {any} Returns the result of `init` when applicable.
		*/
		init() {
			this.disabled = this.$el.dataset.disabled === "true";
			const pressedValue = this.$el.dataset.pressed;
			this.controlled = pressedValue === "true" || pressedValue === "false";
			this.pressed = this.controlled ? pressedValue === "true" : this.$el.dataset.defaultPressed === "true";
			this.initChangeEvent();
		},
		/**
		* Dispatches `rz:toggle:change` ({ pressed, value }) when the pressed state changes, and
		* enables the hidden input (Name/Value) only while pressed (Summit SF-015, decision D-24).
		*/
		initChangeEvent() {
			this.$watch("pressed", (pressed) => {
				const input = this.$el.querySelector(":scope > input[data-toggle-input]");
				if (input) input.disabled = !pressed;
				this.$el.dispatchEvent(new CustomEvent("rz:toggle:change", {
					bubbles: true,
					detail: {
						pressed,
						value: this.$el.dataset.value ?? null
					}
				}));
			});
		},
		/**
		* Executes the `toggle` operation.
		* @returns {any} Returns the result of `toggle` when applicable.
		*/
		toggle() {
			if (this.disabled) return;
			if (this.controlled) return;
			this.pressed = !this.pressed;
		},
		/**
		* Executes the `state` operation.
		* @returns {any} Returns the result of `state` when applicable.
		*/
		state() {
			return this.pressed ? "on" : "off";
		},
		/**
		* Executes the `ariaPressed` operation.
		* @returns {any} Returns the result of `ariaPressed` when applicable.
		*/
		ariaPressed() {
			return this.pressed.toString();
		},
		/**
		* Executes the `dataDisabled` operation.
		* @returns {any} Returns the result of `dataDisabled` when applicable.
		*/
		dataDisabled() {
			return this.disabled ? "" : null;
		}
	};
}
// src/js/lib/components/rzToggleGroup.js
/**
* Toggle group (shadcn/ui Toggle Group, Radix ToggleGroup). Keeps the pressed values, renders each
* item's state (`data-state`, `aria-pressed` or, in a single group, `aria-checked`), enables the
* posted hidden input of each pressed item, and moves focus between items with the arrow keys.
*/
function rzToggleGroup() {
	let root = null;
	let roving = null;
	let onClick = null;
	return {
		/** The pressed values, in item order (writable). */
		values: [],
		_applied: [],
		init() {
			root = this.$el;
			this.values = this.normalize(this.parseValues(root.dataset.defaultValue));
			this._applied = [...this.values];
			this.renderItems();
			onClick = (event) => {
				const item = event.target.closest?.("[data-slot=\"toggle-group-item\"]");
				if (!item || this.ownerOf(item) !== root || this.isItemDisabled(item)) return;
				this.toggleItem(item.dataset.value);
			};
			root.addEventListener("click", onClick);
			if (root.dataset.rovingFocus !== "false") {
				const orientation = root.dataset.orientation === "vertical" ? "vertical" : "horizontal";
				roving = createRovingFocusGroup(root, {
					orientation,
					loop: root.dataset.loop !== "false",
					getItems: () => this.items(),
					isItemDisabled: (item) => this.isItemDisabled(item)
				});
				const pressed = this.items().findIndex((item) => this.values.includes(item.dataset.value) && !this.isItemDisabled(item));
				if (pressed >= 0) roving.setActiveIndex(pressed);
			}
			this.$watch("values", (next) => this.onValuesWritten(next));
		},
		destroy() {
			if (root && onClick) root.removeEventListener("click", onClick);
			roving?.destroy();
			roving = null;
			onClick = null;
		},
		/** The value in a single group ('' when none), or the values in a multiple group. */
		value() {
			return this.isMultiple() ? [...this.values] : this.values[0] ?? "";
		},
		/**
		* Presses the given value (single) or values (multiple) and releases the rest, as if the user had
		* clicked. Values that match no enabled item are ignored. Sends `rz:toggle-group:change` once if
		* the pressed set changed.
		* @param {string|string[]} value
		*/
		setValue(value) {
			this.apply(this.normalize(Array.isArray(value) ? value : [value]));
		},
		/** Presses or releases the item with the given value. */
		toggleItem(value) {
			const key = String(value ?? "");
			if (!key) return;
			let next;
			if (this.isMultiple()) next = this.values.includes(key) ? this.values.filter((v) => v !== key) : [...this.values, key];
			else next = this.values[0] === key ? [] : [key];
			this.apply(this.normalize(next));
		},
		onValuesWritten(next) {
			const normalized = this.normalize(Array.isArray(next) ? next : [next]);
			if (this.same(normalized, this._applied)) {
				if (!this.same(this.values, this._applied)) this.values = [...this._applied];
				return;
			}
			this.apply(normalized);
		},
		apply(next) {
			if (this.same(next, this._applied)) return;
			this._applied = [...next];
			if (!this.same(this.values, next)) this.values = [...next];
			this.renderItems();
			root.dispatchEvent(new CustomEvent("rz:toggle-group:change", {
				bubbles: true,
				detail: {
					id: root.id || null,
					value: this.value(),
					values: [...next]
				}
			}));
		},
		renderItems() {
			const single = !this.isMultiple();
			this.items().forEach((item) => {
				const pressed = this._applied.includes(item.dataset.value);
				item.dataset.state = pressed ? "on" : "off";
				item.setAttribute(single ? "aria-checked" : "aria-pressed", pressed ? "true" : "false");
				const input = item.querySelector(":scope > input[data-toggle-group-input]");
				if (input) input.disabled = !pressed || this.isItemDisabled(item);
			});
		},
		/** Keeps known, enabled values in item order; a single group keeps the first. */
		normalize(list) {
			const wanted = new Set((list || []).filter((v) => v !== null && v !== void 0 && v !== "").map(String));
			const ordered = this.items().filter((item) => wanted.has(item.dataset.value) && !this.isItemDisabled(item)).map((item) => item.dataset.value);
			const unique = [...new Set(ordered)];
			return this.isMultiple() ? unique : unique.slice(0, 1);
		},
		items() {
			return Array.from(root.querySelectorAll("[data-slot=\"toggle-group-item\"]")).filter((item) => this.ownerOf(item) === root);
		},
		ownerOf(item) {
			return item.closest("[x-data=\"rzToggleGroup\"]");
		},
		isItemDisabled(item) {
			return item.disabled || item.hasAttribute("data-disabled");
		},
		isMultiple() {
			return root.dataset.type === "multiple";
		},
		parseValues(json) {
			try {
				const parsed = JSON.parse(json || "[]");
				return Array.isArray(parsed) ? parsed : [];
			} catch {
				return [];
			}
		},
		same(left, right) {
			return left.length === right.length && left.every((v, i) => v === right[i]);
		}
	};
}
// src/js/lib/components/rzResizablePanelGroup.js
var EPSILON = .001;
/**
* Resizable panel group (shadcn/ui Resizable, react-resizable-panels; APG Window Splitter pattern).
* Panels are the group's direct `[data-resizable-panel]` children and handles its direct
* `[data-resizable-handle]` children, in document order. Sizes are percentages of the group that
* always add up to 100. Dragging a handle, or pressing an arrow key on it, grows the panel on one
* side and shrinks the panels on the other side, nearest first, within their min and max sizes. A
* collapsible panel snaps to its collapsed size when it is dragged past half of its minimum size.
*/
function rzResizablePanelGroup() {
	let root = null;
	let panels = [];
	let handles = [];
	let constraints = [];
	let listeners = [];
	let drag = null;
	let destroyed = false;
	let expandedSizes = /* @__PURE__ */ new Map();
	const listen = (target, type, handler, options) => {
		target.addEventListener(type, handler, options);
		listeners.push(() => target.removeEventListener(type, handler, options));
	};
	const round = (value) => Math.round(value * 1e3) / 1e3;
	const number = (value, fallback) => {
		const parsed = Number.parseFloat(value);
		return Number.isFinite(parsed) ? parsed : fallback;
	};
	return {
		/** The panel sizes in percent, in document order (read-only). */
		layout: [],
		init() {
			root = this.$el;
			panels = Array.from(root.children).filter((el) => el.hasAttribute("data-resizable-panel"));
			handles = Array.from(root.children).filter((el) => el.hasAttribute("data-resizable-handle"));
			constraints = panels.map((panel) => ({
				min: number(panel.dataset.minSize, 0),
				max: number(panel.dataset.maxSize, 100),
				collapsible: panel.dataset.collapsible === "true",
				collapsedSize: number(panel.dataset.collapsedSize, 0)
			}));
			this.apply(this.restore() ?? this.initialLayout(), false);
			handles.forEach((handle) => this.bindHandle(handle));
		},
		destroy() {
			destroyed = true;
			this.endDrag();
			listeners.forEach((remove) => remove());
			listeners = [];
		},
		/** Restores the panels' default sizes. */
		resetLayout() {
			this.apply(this.initialLayout(), true);
		},
		isVertical() {
			return root.dataset.orientation === "vertical";
		},
		initialLayout() {
			const defaults = panels.map((panel) => number(panel.dataset.defaultSize, NaN));
			const assigned = defaults.filter(Number.isFinite).reduce((sum, size) => sum + size, 0);
			const unsized = defaults.filter((size) => !Number.isFinite(size)).length;
			const share = unsized ? Math.max(0, 100 - assigned) / unsized : 0;
			return this.normalize(defaults.map((size) => Number.isFinite(size) ? size : share));
		},
		normalize(sizes) {
			const total = sizes.reduce((sum, size) => sum + size, 0);
			return (total > 0 ? sizes.map((size) => size / total * 100) : sizes.map(() => 100 / sizes.length)).map((size, index) => this.clamp(index, size));
		},
		clamp(index, size) {
			const { min, max, collapsible, collapsedSize } = constraints[index];
			if (collapsible && size <= collapsedSize + EPSILON) return collapsedSize;
			return Math.min(max, Math.max(min, size));
		},
		apply(next, notify) {
			const layout = next.map(round);
			if (!(layout.length !== this.layout.length || layout.some((size, index) => Math.abs(size - this.layout[index]) > EPSILON)) && this.layout.length) return;
			this.layout = layout;
			panels.forEach((panel, index) => {
				const size = layout[index];
				panel.style.flex = `${size} 1 0px`;
				panel.dataset.panelSize = String(size);
				const collapsed = constraints[index].collapsible && size <= constraints[index].collapsedSize + EPSILON;
				panel.dataset.state = collapsed ? "collapsed" : "expanded";
			});
			handles.forEach((handle) => {
				const before = this.panelBefore(handle);
				if (before < 0) return;
				const panel = panels[before];
				if (panel.id) handle.setAttribute("aria-controls", panel.id);
				handle.setAttribute("aria-valuenow", String(Math.round(layout[before])));
				handle.setAttribute("aria-valuemin", String(Math.round(constraints[before].collapsible ? constraints[before].collapsedSize : constraints[before].min)));
				handle.setAttribute("aria-valuemax", String(Math.round(constraints[before].max)));
			});
			if (notify) {
				this.persist(layout);
				root.dispatchEvent(new CustomEvent("rz:resizable:layout-change", {
					bubbles: true,
					detail: {
						id: root.id || null,
						layout: layout.slice()
					}
				}));
			}
		},
		panelBefore(handle) {
			let el = handle.previousElementSibling;
			while (el && !el.hasAttribute("data-resizable-panel")) el = el.previousElementSibling;
			return el ? panels.indexOf(el) : -1;
		},
		resize(base, pivot, delta) {
			const next = base.slice();
			if (Math.abs(delta) < EPSILON || pivot < 0 || pivot >= next.length - 1) return next;
			const growIndex = delta > 0 ? pivot : pivot + 1;
			const shrinkOrder = delta > 0 ? next.map((_, i) => i).slice(pivot + 1) : next.map((_, i) => i).slice(0, pivot + 1).reverse();
			const grow = constraints[growIndex];
			let wanted = Math.abs(delta);
			const growFrom = next[growIndex];
			if (grow.collapsible && growFrom <= grow.collapsedSize + EPSILON && grow.min > grow.collapsedSize) {
				const toMin = grow.min - growFrom;
				if (wanted < toMin / 2) return next;
				wanted = Math.max(wanted, toMin);
			}
			wanted = Math.min(wanted, grow.max - growFrom);
			let taken = 0;
			for (const index of shrinkOrder) {
				if (taken >= wanted - EPSILON) break;
				const c = constraints[index];
				const size = next[index];
				const target = size - (wanted - taken);
				let nextSize = Math.max(c.min, target);
				if (c.collapsible && target < c.min && size > c.collapsedSize + EPSILON) nextSize = target < (c.min + c.collapsedSize) / 2 ? c.collapsedSize : c.min;
				if (nextSize > size) nextSize = size;
				taken += size - nextSize;
				next[index] = nextSize;
			}
			next[growIndex] = growFrom + taken;
			return next;
		},
		bindHandle(handle) {
			listen(handle, "pointerdown", (event) => this.startDrag(event, handle));
			listen(handle, "keydown", (event) => this.onHandleKeyDown(event, handle));
			listen(handle, "focus", () => {
				handle.dataset.separator = "active";
			});
			listen(handle, "blur", () => {
				if (!drag) delete handle.dataset.separator;
			});
		},
		startDrag(event, handle) {
			if (event.button !== 0 || handle.hasAttribute("data-disabled")) return;
			event.preventDefault();
			const pivot = this.panelBefore(handle);
			if (pivot < 0) return;
			handle.focus({ preventScroll: true });
			handle.setPointerCapture?.(event.pointerId);
			const rect = root.getBoundingClientRect();
			drag = {
				handle,
				pivot,
				start: this.isVertical() ? event.clientY : event.clientX,
				length: this.isVertical() ? rect.height : rect.width,
				base: this.layout.slice(),
				cursor: document.body.style.cursor,
				userSelect: document.body.style.userSelect
			};
			handle.dataset.separator = "active";
			document.body.style.cursor = this.isVertical() ? "ns-resize" : "ew-resize";
			document.body.style.userSelect = "none";
			const onMove = (moveEvent) => this.onDrag(moveEvent);
			const onUp = () => this.endDrag();
			window.addEventListener("pointermove", onMove);
			window.addEventListener("pointerup", onUp);
			window.addEventListener("pointercancel", onUp);
			drag.cleanup = () => {
				window.removeEventListener("pointermove", onMove);
				window.removeEventListener("pointerup", onUp);
				window.removeEventListener("pointercancel", onUp);
			};
		},
		onDrag(event) {
			if (!drag || destroyed || drag.length <= 0) return;
			const delta = ((this.isVertical() ? event.clientY : event.clientX) - drag.start) / drag.length * 100;
			this.apply(this.resize(drag.base, drag.pivot, delta), true);
		},
		endDrag() {
			if (!drag) return;
			drag.cleanup?.();
			document.body.style.cursor = drag.cursor;
			document.body.style.userSelect = drag.userSelect;
			if (document.activeElement !== drag.handle) delete drag.handle.dataset.separator;
			drag = null;
		},
		onHandleKeyDown(event, handle) {
			if (handle.hasAttribute("data-disabled")) return;
			const pivot = this.panelBefore(handle);
			if (pivot < 0) return;
			const step = number(root.dataset.keyboardStep, 10);
			const vertical = this.isVertical();
			let delta = null;
			switch (event.key) {
				case "ArrowLeft":
					if (!vertical) delta = -step;
					break;
				case "ArrowRight":
					if (!vertical) delta = step;
					break;
				case "ArrowUp":
					if (vertical) delta = -step;
					break;
				case "ArrowDown":
					if (vertical) delta = step;
					break;
				case "Home":
					delta = -100;
					break;
				case "End":
					delta = 100;
					break;
				case "Enter":
					this.toggleCollapse(pivot);
					event.preventDefault();
					return;
				default: return;
			}
			if (delta === null) return;
			event.preventDefault();
			this.apply(this.resize(this.layout, pivot, delta), true);
		},
		toggleCollapse(index) {
			const c = constraints[index];
			if (!c?.collapsible) return;
			const size = this.layout[index];
			if (size <= c.collapsedSize + EPSILON) {
				const target = expandedSizes.get(index) ?? c.min;
				this.apply(this.resize(this.layout, index, target - size), true);
			} else {
				expandedSizes.set(index, size);
				const shrink = size - c.collapsedSize;
				const next = this.layout.slice();
				next[index] = c.collapsedSize;
				next[index + 1] = Math.min(constraints[index + 1].max, next[index + 1] + shrink);
				const total = next.reduce((sum, value) => sum + value, 0);
				if (Math.abs(total - 100) < EPSILON) this.apply(next, true);
			}
		},
		storageKey() {
			const id = root.dataset.autoSaveId;
			return id ? `rz-resizable:${id}:${panels.length}` : null;
		},
		restore() {
			const key = this.storageKey();
			if (!key) return null;
			try {
				const saved = JSON.parse(window.localStorage.getItem(key) ?? "null");
				if (Array.isArray(saved) && saved.length === panels.length && saved.every(Number.isFinite)) return this.normalize(saved);
			} catch {}
			return null;
		},
		persist(layout) {
			const key = this.storageKey();
			if (!key) return;
			try {
				window.localStorage.setItem(key, JSON.stringify(layout));
			} catch {}
		}
	};
}
export { accordionItem, rzAccordion, rzAlert, rzAspectRatio, rzBackToTop, rzClipboard, rzCollapsible, rzDarkModeToggle, rzFocusFirstInvalid, rzHeading, rzIndicator, rzInputGroupAddon, rzPrependInput, rzProgress, rzResizablePanelGroup, rzTabs, rzToggle, rzToggleGroup };

//# sourceMappingURL=core-common-BbejPQJ2.js.map