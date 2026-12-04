import { n as getFocusableElements, r as isFocusable } from "./focusable-BJl0SvsU.js";
import { a as registerDismissableLayer, i as createDismissableLayer, r as removeMissingReferences, t as focusInsideNestedTrap } from "./nestedTrapFocus-D4MZrAxS.js";
import { n as takeBufferedEvent } from "./bootstrap-zh6cJ3TR.js";
// src/js/runtime/a11y/focusScope.js
var scopeStack = [];
function resolveElement(container, value) {
	if (!value) return null;
	if (typeof value === "string") return container.querySelector?.(value) ?? null;
	return value?.nodeType === 1 ? value : null;
}
function focusElement(target) {
	if (!target || typeof target.focus !== "function") return false;
	target.focus();
	return true;
}
function getTopScope() {
	return scopeStack[scopeStack.length - 1] ?? null;
}
function removeFromStack(scope) {
	const index = scopeStack.lastIndexOf(scope);
	if (index >= 0) scopeStack.splice(index, 1);
}
/**
* Creates a focus scope that traps tab navigation inside a container.
*
* @param {Element} container Root modal container.
* @param {{ initialFocus?: string|Element, fallbackFocus?: string|Element, throwOnNoFocusable?: boolean }} [options]
* @returns {{ activate: () => Element | null, deactivate: () => Element | null, isActive: () => boolean, focusInitial: () => Element | null }} Scope API.
*/
function createFocusScope(container, options = {}) {
	if (!container || container.nodeType !== 1) throw new Error("[RizzyUI] createFocusScope requires a valid container element.");
	const config = {
		initialFocus: options.initialFocus ?? null,
		fallbackFocus: options.fallbackFocus ?? null,
		throwOnNoFocusable: options.throwOnNoFocusable ?? false
	};
	let active = false;
	let previouslyFocused = null;
	function focusInitialTarget() {
		const explicitInitial = resolveElement(container, config.initialFocus);
		if (explicitInitial && isFocusable(explicitInitial)) {
			focusElement(explicitInitial);
			return explicitInitial;
		}
		const tabbables = getFocusableElements(container);
		if (tabbables.length) {
			focusElement(tabbables[0]);
			return tabbables[0];
		}
		if (config.throwOnNoFocusable) throw new Error("[RizzyUI] Focus scope activation failed: no focusable elements found in container.");
		const fallback = resolveElement(container, config.fallbackFocus) ?? container;
		if (!isFocusable(fallback) && fallback !== container) throw new Error("[RizzyUI] Focus scope fallbackFocus must resolve to a focusable element.");
		focusElement(fallback);
		return fallback;
	}
	function onKeyDown(event) {
		if (!active || getTopScope() !== api || event.key !== "Tab") return;
		const candidates = getFocusableElements(container).filter((el) => el.getAttribute?.("tabindex") !== "-1");
		if (!candidates.length) {
			event.preventDefault();
			return;
		}
		const first = candidates[0];
		const last = candidates[candidates.length - 1];
		const activeElement = container.ownerDocument?.activeElement;
		if (event.shiftKey) {
			if (activeElement === first || !container.contains(activeElement)) {
				event.preventDefault();
				focusElement(last);
			}
			return;
		}
		if (activeElement === last || !container.contains(activeElement)) {
			event.preventDefault();
			focusElement(first);
		}
	}
	const api = {
		activate() {
			if (active) return container.ownerDocument?.activeElement ?? null;
			previouslyFocused = container.ownerDocument?.activeElement ?? null;
			active = true;
			scopeStack.push(api);
			container.addEventListener("keydown", onKeyDown, true);
			return focusInitialTarget();
		},
		deactivate() {
			if (!active) return null;
			active = false;
			container.removeEventListener("keydown", onKeyDown, true);
			removeFromStack(api);
			if (previouslyFocused && previouslyFocused.isConnected && isFocusable(previouslyFocused)) {
				focusElement(previouslyFocused);
				return previouslyFocused;
			}
			const fallback = resolveElement(container, config.fallbackFocus) ?? container.ownerDocument?.body ?? null;
			focusElement(fallback);
			return fallback;
		},
		isActive() {
			return active;
		},
		/**
		* Moves focus to the initial target again (the configured initialFocus, the first focusable
		* element, or the fallback). Used when something outside the scope pulled focus back out right
		* after activation, such as a modal dialog's trap before a nested trap takes over.
		* @returns {Element|null}
		*/
		focusInitial() {
			return active ? focusInitialTarget() : null;
		}
	};
	return api;
}
// src/js/runtime/documentScrollLock.js
var _globalThis;
/**
* @file Ownership of the page's scroll lock (CAC-002).
*
* A modal dialog stops the page behind it from scrolling by adding `overflow-hidden` to `<body>` and
* compensating for the scrollbar with `--page-scrollbar-width`. Several dialogs can be open at once,
* and a closed dialog can be destroyed (an htmx swap removed it) while another is open, so the lock
* is counted per owner: the first owner saves the body's own class and property and applies the
* lock, the last owner to release it restores what the page had before. An owner that never
* acquired the lock releases nothing.
*
* Internal runtime module, not a public API. State is shared through `globalThis` because component
* bundles may carry their own copy of this module.
*/
var state = (_globalThis = globalThis).__rzScrollLock ?? (_globalThis.__rzScrollLock = {
	owners: /* @__PURE__ */ new Set(),
	saved: null
});
var LOCK_CLASS = "overflow-hidden";
var WIDTH_PROPERTY = "--page-scrollbar-width";
/**
* Locks page scrolling on behalf of `owner`. Acquiring twice with the same owner counts once.
* @param {object} owner Any object that identifies the instance (keep the same reference to release).
*/
function acquireScrollLock(owner) {
	const body = globalThis.document?.body;
	if (!owner || !body || state.owners.has(owner)) return;
	if (state.owners.size === 0) {
		state.saved = {
			hadClass: body.classList.contains(LOCK_CLASS),
			width: body.style.getPropertyValue(WIDTH_PROPERTY)
		};
		const widthBefore = body.offsetWidth;
		body.classList.add(LOCK_CLASS);
		if (!state.saved.hadClass) body.style.setProperty(WIDTH_PROPERTY, `${body.offsetWidth - widthBefore}px`);
	}
	state.owners.add(owner);
}
/**
* Releases `owner`'s lock. When the last owner releases, the body's class and scrollbar property go
* back to what they were before the first owner acquired the lock. Safe to call when `owner` holds
* no lock (a closed dialog being destroyed).
* @param {object} owner The reference passed to {@link acquireScrollLock}.
*/
function releaseScrollLock(owner) {
	if (!owner || !state.owners.delete(owner) || state.owners.size > 0) return;
	const body = globalThis.document?.body;
	const saved = state.saved;
	state.saved = null;
	if (!body || !saved) return;
	if (!saved.hadClass) body.classList.remove(LOCK_CLASS);
	if (saved.width) body.style.setProperty(WIDTH_PROPERTY, saved.width);
	else body.style.removeProperty(WIDTH_PROPERTY);
}
// src/js/lib/components/rzModal.js
function rzModal() {
	const scrollLockOwner = {};
	return {
		modalOpen: false,
		eventTriggerName: "",
		closeEventName: "rz:dialog-close",
		closeOnEscape: true,
		closeOnClickOutside: true,
		modalId: "",
		bodyId: "",
		footerId: "",
		nonce: "",
		_openListener: null,
		_closeEventListener: null,
		_focusScope: null,
		_unregisterLayer: null,
		_lastInvoker: null,
		init() {
			this.modalId = this.$el.dataset.modalId || "";
			this.bodyId = this.$el.dataset.bodyId || "";
			this.footerId = this.$el.dataset.footerId || "";
			this.nonce = this.$el.dataset.nonce || "";
			this.eventTriggerName = this.$el.dataset.eventTriggerName || "";
			this.closeEventName = this.$el.dataset.closeEventName || this.closeEventName;
			this.closeOnEscape = this.$el.dataset.closeOnEscape !== "false";
			this.closeOnClickOutside = this.$el.dataset.closeOnClickOutside !== "false";
			this.$el.dispatchEvent(new CustomEvent("rz:modal-initialized", {
				detail: {
					modalId: this.modalId,
					bodyId: this.bodyId,
					footerId: this.footerId
				},
				bubbles: true
			}));
			if (this.eventTriggerName) {
				this._openListener = (e) => this.openModal(e);
				window.addEventListener(this.eventTriggerName, this._openListener);
				const buffered = takeBufferedEvent(this.eventTriggerName, {
					element: this.$el,
					ids: [this.modalId, this.$el.id],
					filtersById: false
				});
				if (buffered) this.$nextTick(() => this.openModal(new CustomEvent(this.eventTriggerName, { detail: buffered.detail })));
			}
			this._closeEventListener = (event) => {
				const target = event?.detail?.id;
				if (target && target !== this.modalId && target !== this.$el.id) return;
				if (this.modalOpen) this.closeModalInternally("event");
			};
			window.addEventListener(this.closeEventName, this._closeEventListener);
			this.$nextTick(() => {
				const dialogElement = this._resolveDialogElement();
				if (dialogElement) this._ensureAriaRelationships(dialogElement);
			});
			this.$watch("modalOpen", (value) => {
				if (value) acquireScrollLock(scrollLockOwner);
				else releaseScrollLock(scrollLockOwner);
				if (value) this.$nextTick(() => {
					this._activateAccessibility();
					this.$el.dispatchEvent(new CustomEvent("rz:modal-after-open", {
						detail: { modalId: this.modalId },
						bubbles: true
					}));
				});
				else {
					this._deactivateAccessibility();
					this.$nextTick(() => {
						this.$el.dispatchEvent(new CustomEvent("rz:modal-after-close", {
							detail: { modalId: this.modalId },
							bubbles: true
						}));
					});
				}
			});
		},
		destroy() {
			if (this._openListener && this.eventTriggerName) window.removeEventListener(this.eventTriggerName, this._openListener);
			if (this._closeEventListener) window.removeEventListener(this.closeEventName, this._closeEventListener);
			this._deactivateAccessibility();
			releaseScrollLock(scrollLockOwner);
		},
		_resolveDialogElement() {
			return this.$refs?.rzModalPanel ?? this.$el.querySelector("[role=\"dialog\"], [role=\"alertdialog\"], [data-modal-panel=\"true\"]");
		},
		_ensureAriaRelationships(dialogElement) {
			const labelledBy = dialogElement.getAttribute("aria-labelledby");
			const describedBy = dialogElement.getAttribute("aria-describedby");
			if (labelledBy && !document.getElementById(labelledBy)) dialogElement.removeAttribute("aria-labelledby");
			if (describedBy && !document.getElementById(describedBy)) dialogElement.removeAttribute("aria-describedby");
		},
		_activateAccessibility() {
			const dialogElement = this._resolveDialogElement();
			if (!dialogElement) return;
			this._ensureAriaRelationships(dialogElement);
			this._focusScope?.deactivate();
			this._focusScope = createFocusScope(dialogElement, {
				fallbackFocus: dialogElement,
				initialFocus: this.$el.dataset.initialFocus || null
			});
			this._focusScope.activate();
			this._unregisterLayer?.();
			const dismissable = createDismissableLayer();
			this._unregisterLayer = dismissable.registerLayer({
				id: this.modalId || void 0,
				root: dialogElement,
				onEscape: (event) => {
					if (!this.closeOnEscape) event.preventDefault();
				},
				onOutsidePointer: (event) => {
					if (!this.closeOnClickOutside) event.preventDefault();
				},
				onDismiss: ({ reason }) => this.closeModalInternally(reason)
			});
		},
		_deactivateAccessibility() {
			if (this._unregisterLayer) {
				this._unregisterLayer();
				this._unregisterLayer = null;
			}
			if (this._focusScope) {
				const dialogElement = this._resolveDialogElement();
				const restored = this._focusScope.deactivate();
				this._focusScope = null;
				const restoredInsidePanel = !!(restored && dialogElement?.contains?.(restored));
				if ((!restored || restored === document.body || restoredInsidePanel) && this._lastInvoker?.isConnected) this._lastInvoker.focus();
			}
		},
		/**
		* Click handler for DialogTrigger / AlertDialogTrigger. Records the trigger for focus
		* restoration and raises the dialog's open event on window, so every dialog that shares
		* the event name opens as before. Bound with x-on:click (CSP-safe, unlike an inline onclick).
		*/
		openFromTrigger(event) {
			const invoker = event?.currentTarget?.nodeType === 1 ? event.currentTarget : null;
			if (this.eventTriggerName) window.dispatchEvent(new CustomEvent(this.eventTriggerName, { detail: { invoker } }));
			else this.openModal(event);
		},
		openModal(event = null) {
			const invoker = event?.detail?.invoker ?? (event?.target?.nodeType === 1 ? event.target : null) ?? document.activeElement;
			if (invoker?.nodeType === 1 && invoker !== document.body) this._lastInvoker = invoker;
			const beforeOpenEvent = new CustomEvent("rz:modal-before-open", {
				detail: {
					modalId: this.modalId,
					originalEvent: event
				},
				bubbles: true,
				cancelable: true
			});
			this.$el.dispatchEvent(beforeOpenEvent);
			if (!beforeOpenEvent.defaultPrevented) this.modalOpen = true;
		},
		closeModalInternally(reason = "unknown") {
			const beforeCloseEvent = new CustomEvent("rz:modal-before-close", {
				detail: {
					modalId: this.modalId,
					reason
				},
				bubbles: true,
				cancelable: true
			});
			this.$el.dispatchEvent(beforeCloseEvent);
			if (!beforeCloseEvent.defaultPrevented) {
				this.modalOpen = false;
				releaseScrollLock(scrollLockOwner);
			}
		},
		closeModal() {
			this.closeModalInternally("button");
		},
		handleClickOutside() {
			if (this.closeOnClickOutside) this.closeModalInternally("backdrop");
		}
	};
}
// src/js/lib/components/rzSheet.js
function rzSheet() {
	return {
		open: false,
		modal: true,
		dismissOnOutsideClick: true,
		focusScope: null,
		unregisterLayer: null,
		nestedTrapActive: false,
		_returnFocus: null,
		init() {
			this.open = this.$el.dataset.defaultOpen === "true";
			this.modal = this.$el.dataset.modal !== "false";
			this.dismissOnOutsideClick = this.$el.dataset.dismissOnOutsideClick !== "false";
			const targets = (event) => {
				const id = event?.detail?.id;
				return !id || id === this.$el.id;
			};
			const openEvent = this.$el.dataset.eventTriggerName || "";
			const closeEvent = this.$el.dataset.closeEventName || "rz:sheet-close";
			this._onOpenEvent = (event) => {
				if (targets(event)) this.show();
			};
			this._onCloseEvent = (event) => {
				if (targets(event)) this.close();
			};
			if (openEvent) {
				window.addEventListener(openEvent, this._onOpenEvent);
				this.$el.__rzFiltersEventsById = true;
				const buffered = takeBufferedEvent(openEvent, {
					element: this.$el,
					ids: [this.$el.id],
					filtersById: true
				});
				if (buffered) this.$nextTick(() => this._onOpenEvent({ detail: buffered.detail }));
			}
			window.addEventListener(closeEvent, this._onCloseEvent);
			this._eventNames = {
				openEvent,
				closeEvent
			};
			const notify = (isOpen) => this.$el.dispatchEvent(new CustomEvent(isOpen ? "rz:sheet:open" : "rz:sheet:close", {
				bubbles: true,
				detail: { id: this.$el.id }
			}));
			this.$watch("open", (isOpen) => {
				if (isOpen) {
					this.nestedTrapActive = this.modal && !!this.$el.closest?.("[aria-modal=\"true\"]");
					this._returnFocus = this.nestedTrapActive ? document.activeElement : null;
					this.registerInteractions();
					this.applyClosedState(false);
					notify(true);
					return;
				}
				const nested = this.nestedTrapActive;
				const returnTo = this._returnFocus;
				this.nestedTrapActive = false;
				this._returnFocus = null;
				this.teardownInteractions();
				this.applyClosedState(true);
				if (nested && returnTo?.isConnected) this.$nextTick(() => returnTo.focus());
				notify(false);
			});
			this.$nextTick(() => {
				removeMissingReferences(this.getPanel());
				this.applyClosedState(!this.open);
				if (this.open) {
					this.registerInteractions();
					notify(true);
				}
			});
		},
		registerInteractions() {
			const panel = this.getPanel();
			if (!panel) return;
			removeMissingReferences(panel);
			if (!this.unregisterLayer) this.unregisterLayer = registerDismissableLayer({
				root: panel,
				onDismiss: ({ reason }) => {
					if (!this.open) return;
					if (reason === "outside-pointer" && !this.dismissOnOutsideClick) return;
					this.close();
				}
			});
			if (this.modal && !this.focusScope) {
				const activate = (attempt) => {
					if (!this.open || this.focusScope || !panel.isConnected) return;
					if (panel.getClientRects().length === 0 && attempt < 10) {
						requestAnimationFrame(() => activate(attempt + 1));
						return;
					}
					this.focusScope = createFocusScope(panel, {
						fallbackFocus: panel,
						initialFocus: this.$el.dataset.initialFocus || null
					});
					this.focusScope.activate();
					if (this.nestedTrapActive) focusInsideNestedTrap({
						container: panel,
						focus: () => this.focusScope?.focusInitial(),
						isOpen: () => this.open
					});
				};
				this.$nextTick(() => activate(0));
			}
		},
		destroy() {
			this.teardownInteractions();
			if (this._eventNames?.openEvent) window.removeEventListener(this._eventNames.openEvent, this._onOpenEvent);
			if (this._eventNames) window.removeEventListener(this._eventNames.closeEvent, this._onCloseEvent);
		},
		teardownInteractions() {
			if (this.focusScope) {
				this.focusScope.deactivate();
				this.focusScope = null;
			}
			if (this.unregisterLayer) {
				this.unregisterLayer();
				this.unregisterLayer = null;
			}
		},
		applyClosedState(closed) {
			const panel = this.getPanel();
			if (!panel) return;
			panel.setAttribute("aria-hidden", closed ? "true" : "false");
		},
		getPanel() {
			return this.$refs?.rzSheetPanel ?? this.$root.querySelector("[data-rz-sheet-panel]");
		},
		toggle() {
			this.open = !this.open;
		},
		close() {
			this.open = false;
		},
		show() {
			this.open = true;
		},
		state() {
			return this.open ? "open" : "closed";
		}
	};
}
// src/js/lib/components/rzSidebar.js
var sidebarInstances = /* @__PURE__ */ new WeakMap();
function isEditableTarget(target) {
	if (!target || target.nodeType !== 1) return false;
	const tagName = target.tagName?.toLowerCase();
	return target.isContentEditable === true || tagName === "input" || tagName === "textarea" || tagName === "select";
}
function emitSidebarEvent(root, name, detail) {
	root?.dispatchEvent?.(new CustomEvent(name, {
		detail,
		bubbles: true
	}));
}
function rzSidebar() {
	return {
		open: true,
		openMobile: false,
		isMobile: false,
		collapsible: "offcanvas",
		shortcut: "b",
		cookieName: "sidebar_state",
		mobileBreakpoint: 768,
		_keydownHandler: null,
		_resizeHandler: null,
		_lastOpenMobile: false,
		/**
		* Initializes the component, loading configuration from data attributes,
		* restoring persisted state from cookies, and setting up event listeners.
		*/
		init() {
			sidebarInstances.get(this.$el)?.destroy?.();
			sidebarInstances.set(this.$el, this);
			this.collapsible = this.$el.dataset.collapsible || "offcanvas";
			this.shortcut = this.$el.dataset.shortcut || "b";
			this.cookieName = this.$el.dataset.cookieName || "sidebar_state";
			this.mobileBreakpoint = parseInt(this.$el.dataset.mobileBreakpoint, 10) || 768;
			const defaultOpen = this.$el.dataset.defaultOpen === "true";
			const savedState = this.cookieName ? document.cookie.split("; ").find((row) => row.startsWith(`${this.cookieName}=`))?.split("=")[1] : null;
			this.open = savedState !== null && savedState !== void 0 ? savedState === "true" : defaultOpen;
			this._lastOpenMobile = this.openMobile;
			this.checkIfMobile();
			this.bindGlobalListeners();
			this.$watch("open", (value) => {
				if (this.cookieName) document.cookie = `${this.cookieName}=${value}; path=/; max-age=604800`;
				emitSidebarEvent(this.$el, "rz:sidebar:state-change", this.stateDetail());
			});
			this.$watch("openMobile", (value) => {
				if (this._lastOpenMobile === value) return;
				this._lastOpenMobile = value;
				emitSidebarEvent(this.$el, value ? "rz:sidebar:mobile-open" : "rz:sidebar:mobile-close", this.stateDetail());
				emitSidebarEvent(this.$el, "rz:sidebar:state-change", this.stateDetail());
			});
			this.$watch("isMobile", () => {
				this.openMobile = false;
				emitSidebarEvent(this.$el, "rz:sidebar:breakpoint-change", this.stateDetail());
			});
		},
		/**
		* Removes window-level event listeners registered during initialization.
		*/
		destroy() {
			if (this._keydownHandler) {
				window.removeEventListener("keydown", this._keydownHandler);
				this._keydownHandler = null;
			}
			if (this._resizeHandler) {
				window.removeEventListener("resize", this._resizeHandler);
				this._resizeHandler = null;
			}
			if (sidebarInstances.get(this.$el) === this) sidebarInstances.delete(this.$el);
		},
		/**
		* Registers global listeners used by the sidebar runtime.
		*/
		bindGlobalListeners() {
			this.destroy();
			sidebarInstances.set(this.$el, this);
			this._keydownHandler = (event) => {
				if (event.defaultPrevented || isEditableTarget(event.target) || !this.shortcut) return;
				if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === this.shortcut.toLowerCase()) {
					event.preventDefault();
					this.toggle();
				}
			};
			this._resizeHandler = () => {
				this.checkIfMobile();
			};
			window.addEventListener("keydown", this._keydownHandler);
			window.addEventListener("resize", this._resizeHandler);
		},
		/**
		* Checks if the current viewport width is below the configured mobile breakpoint.
		*/
		checkIfMobile() {
			this.isMobile = window.innerWidth < this.mobileBreakpoint;
		},
		/**
		* Toggles the sidebar's visibility depending on the current viewport mode.
		*/
		toggle() {
			if (this.isMobile) this.openMobile = !this.openMobile;
			else this.open = !this.open;
		},
		/**
		* Explicitly sets the open state for the desktop sidebar.
		* @param {boolean} value
		*/
		setOpen(value) {
			this.open = value;
		},
		/**
		* Explicitly sets the open state for the mobile sidebar.
		* @param {boolean} value
		*/
		setOpenMobile(value) {
			this.openMobile = value;
		},
		/**
		* Closes the sidebar for both mobile and desktop states.
		*/
		close() {
			if (this.isMobile) this.openMobile = false;
		},
		/**
		* Returns whether the mobile sidebar is currently open.
		* @returns {boolean}
		*/
		isMobileOpen() {
			return this.openMobile;
		},
		/**
		* Gets the trigger expanded state for the current viewport mode.
		* @returns {string} "true" or "false"
		*/
		get triggerExpanded() {
			return (this.isMobile ? this.openMobile : this.open) ? "true" : "false";
		},
		/**
		* Gets the desktop state string representation for Tailwind data attributes.
		* @returns {string} "expanded" or "collapsed"
		*/
		get desktopState() {
			return this.open ? "expanded" : "collapsed";
		},
		/**
		* Gets the current overall state string representation.
		* @returns {string} "expanded" or "collapsed"
		*/
		get state() {
			return this.open ? "expanded" : "collapsed";
		},
		/**
		* Gets the mobile state string representation for Tailwind data attributes.
		* @returns {string} "open" or "closed"
		*/
		get mobileState() {
			return this.openMobile ? "open" : "closed";
		},
		/**
		* Retrieves the collapsible attribute value when the sidebar is collapsed.
		* Used to toggle the CSS width configurations dynamically.
		* @returns {string}
		*/
		getCollapsibleAttribute() {
			return this.state === "collapsed" ? this.collapsible : "";
		},
		/**
		* Creates a serializable state payload for custom events.
		* @returns {{open: boolean, openMobile: boolean, isMobile: boolean, desktopState: string, mobileState: string, collapsible: string}}
		*/
		stateDetail() {
			return {
				open: this.open,
				openMobile: this.openMobile,
				isMobile: this.isMobile,
				desktopState: this.desktopState,
				mobileState: this.mobileState,
				collapsible: this.collapsible
			};
		}
	};
}
export { rzModal, rzSheet, rzSidebar };

//# sourceMappingURL=dialogs-panels-runtime-Ujb-rIPE.js.map