import { i as registerDismissableLayer, t as linkToTrigger } from "./triggerReference-DvBOUMly.js";
import { a as offset, i as flip, o as shift, r as computePosition, s as size } from "./floating-ui.dom-6Ri9DgjP.js";
import { t as createRovingFocusGroup } from "./rovingFocusGroup-C7pkTXW2.js";
import { t as focusInsideNestedTrap } from "./nestedTrapFocus-CjEvutpB.js";
import { n as getFocusableElements, t as focusFirst } from "./focusable-BJl0SvsU.js";
import { t as createTypeahead } from "./typeahead-kyeWLK4w.js";
import { n as releaseScrollLock, t as acquireScrollLock } from "./documentScrollLock-CfooSiIA.js";
// src/js/lib/components/rzDropdownMenu.js
/**
* Applies the checked state of a checkbox or radio item before the menu closes, and reports the
* change from the menu's root element, which stays in place in the page while the content is
* teleported. A radio item that is already checked changes nothing.
* @param {HTMLElement} item The chosen item.
* @param {HTMLElement | null | undefined} source The element the change events are dispatched from.
*/
function applyItemChoice(item, source) {
	const role = item.getAttribute("role");
	const dispatch = (name, detail) => source?.dispatchEvent(new CustomEvent(`rz:dropdown-menu:${name}`, {
		bubbles: true,
		composed: true,
		detail
	}));
	const setChecked = (element, checked) => {
		element.setAttribute("aria-checked", String(checked));
		element.dataset.state = checked ? "checked" : "unchecked";
	};
	if (role === "menuitemcheckbox") {
		const checked = item.getAttribute("aria-checked") !== "true";
		setChecked(item, checked);
		dispatch("checked-change", {
			itemId: item.id || null,
			value: item.dataset.value ?? null,
			checked
		});
	} else if (role === "menuitemradio") {
		if (item.getAttribute("aria-checked") === "true") return;
		const group = item.closest("[data-dropdown-menu-radio-group]");
		group?.querySelectorAll("[role=\"menuitemradio\"]").forEach((radio) => {
			if (radio.closest("[data-dropdown-menu-radio-group]") === group) setChecked(radio, radio === item);
		});
		if (group) group.dataset.value = item.dataset.value ?? "";
		dispatch("value-change", {
			group: group?.dataset.name || group?.id || null,
			value: item.dataset.value ?? null,
			text: (item.dataset.textValue || item.textContent || "").replace(/\s+/g, " ").trim()
		});
	}
}
function rzDropdownMenu() {
	/**
	* Manages the state and behavior of the root dropdown menu.
	*/
	return {
		open: false,
		isModal: true,
		ariaExpanded: "false",
		trapActive: false,
		focusedIndex: null,
		menuItems: [],
		parentEl: null,
		triggerEl: null,
		contentEl: null,
		anchor: "bottom",
		pixelOffset: 3,
		isSubmenuActive: false,
		selfId: null,
		_unregisterLayer: null,
		_rovingFocus: null,
		init() {
			if (!this.$el.id) this.$el.id = crypto.randomUUID();
			this.selfId = this.$el.id;
			this.parentEl = this.$el;
			this.triggerEl = this.$refs.trigger;
			this.anchor = this.$el.dataset.anchor || "bottom";
			this.pixelOffset = parseInt(this.$el.dataset.offset) || 6;
			this.isModal = this.$el.dataset.modal !== "false";
			this.$watch("open", (value) => {
				if (value) {
					this.$nextTick(() => {
						this.contentEl = document.getElementById(`${this.selfId}-content`);
						if (!this.contentEl) return;
						linkToTrigger(this.triggerEl, this.contentEl);
						this.updatePosition();
						this.menuItems = this.getEnabledMenuItems();
						this.registerDismissableLayer();
						this.setupRovingFocus();
					});
					this.ariaExpanded = "true";
					this.triggerEl.dataset.state = "open";
					this.trapActive = this.isModal || !!this.$el.closest?.("[aria-modal=\"true\"]");
				} else {
					this.focusedIndex = null;
					this.closeAllSubmenus();
					this.ariaExpanded = "false";
					delete this.triggerEl.dataset.state;
					this.trapActive = false;
					this.destroyRovingFocus();
					this.unregisterDismissableLayer();
					this.contentEl = null;
				}
			});
		},
		updatePosition() {
			if (!this.triggerEl || !this.contentEl) return;
			const contentEl = this.contentEl;
			contentEl.style.setProperty("--rizzy-dropdown-trigger-width", `${this.triggerEl.offsetWidth}px`);
			computePosition(this.triggerEl, contentEl, {
				placement: this.anchor,
				middleware: [
					offset(this.pixelOffset),
					flip(),
					shift({ padding: 8 })
				]
			}).then(({ x, y }) => {
				if (this.contentEl !== contentEl) return;
				Object.assign(contentEl.style, {
					left: `${x}px`,
					top: `${y}px`
				});
			});
		},
		/**
		* Executes the `toggle` operation.
		* @returns {any} Returns the result of `toggle` when applicable.
		*/
		toggle() {
			if (this.open) {
				this.open = false;
				let self = this;
				this.$nextTick(() => self.triggerEl?.focus());
			} else {
				this.open = true;
				this.focusedIndex = -1;
			}
		},
		/**
		* Executes the `handleOutsideClick` operation.
		* @returns {any} Returns the result of `handleOutsideClick` when applicable.
		*/
		handleOutsideClick() {
			if (!this.open) return;
			this.open = false;
			let self = this;
			this.$nextTick(() => self.triggerEl?.focus());
		},
		/**
		* Executes the `handleTriggerKeydown` operation.
		* @param {any} event Input value for this method.
		* @returns {any} Returns the result of `handleTriggerKeydown` when applicable.
		*/
		handleTriggerKeydown(event) {
			if ([
				"Enter",
				" ",
				"ArrowDown",
				"ArrowUp"
			].includes(event.key)) {
				event.preventDefault();
				this.open = true;
				this.$nextTick(() => {
					if (event.key === "ArrowUp") this.focusLastItem();
					else this.focusFirstItem();
				});
			}
		},
		getEnabledMenuItems() {
			if (!this.contentEl) return [];
			return Array.from(this.contentEl.querySelectorAll("[role^=\"menuitem\"]:not([disabled],[aria-disabled=\"true\"])"));
		},
		destroy() {
			this.unregisterDismissableLayer();
			this.destroyRovingFocus();
		},
		registerDismissableLayer() {
			this.unregisterDismissableLayer();
			if (!this.contentEl) return;
			this._unregisterLayer = registerDismissableLayer({
				id: this.selfId,
				root: this.contentEl,
				onDismiss: () => {
					this.open = false;
					this.$nextTick(() => this.triggerEl?.focus());
				}
			});
		},
		unregisterDismissableLayer() {
			if (this._unregisterLayer) {
				this._unregisterLayer();
				this._unregisterLayer = null;
			}
		},
		setupRovingFocus() {
			this.destroyRovingFocus();
			if (!this.contentEl) return;
			this._rovingFocus = createRovingFocusGroup(this.contentEl, {
				orientation: "vertical",
				loop: true,
				disabledItemPolicy: "skip",
				getItems: () => this.getEnabledMenuItems()
			});
			this.menuItems = this._rovingFocus.updateItems();
		},
		destroyRovingFocus() {
			if (this._rovingFocus) {
				this._rovingFocus.destroy();
				this._rovingFocus = null;
			}
		},
		/**
		* Executes the `focusNextItem` operation.
		* @returns {any} Returns the result of `focusNextItem` when applicable.
		*/
		focusNextItem() {
			if (!this.menuItems.length) return;
			this.focusedIndex = this.focusedIndex === null || this.focusedIndex >= this.menuItems.length - 1 ? 0 : this.focusedIndex + 1;
			this.focusCurrentItem();
		},
		/**
		* Executes the `focusPreviousItem` operation.
		* @returns {any} Returns the result of `focusPreviousItem` when applicable.
		*/
		focusPreviousItem() {
			if (!this.menuItems.length) return;
			this.focusedIndex = this.focusedIndex === null || this.focusedIndex <= 0 ? this.menuItems.length - 1 : this.focusedIndex - 1;
			this.focusCurrentItem();
		},
		/**
		* Executes the `focusFirstItem` operation.
		* @returns {any} Returns the result of `focusFirstItem` when applicable.
		*/
		focusFirstItem() {
			if (!this.ensureMenuItems()) return;
			this.focusedIndex = 0;
			this.focusCurrentItem();
		},
		ensureMenuItems() {
			if (!this.contentEl) this.contentEl = document.getElementById(`${this.selfId}-content`);
			if (!this.menuItems?.length) this.menuItems = this.getEnabledMenuItems();
			return this.menuItems.length > 0;
		},
		/**
		* Executes the `focusLastItem` operation.
		* @returns {any} Returns the result of `focusLastItem` when applicable.
		*/
		focusLastItem() {
			if (!this.ensureMenuItems()) return;
			this.focusedIndex = this.menuItems.length - 1;
			this.focusCurrentItem();
		},
		/**
		* Executes the `focusCurrentItem` operation.
		* @returns {any} Returns the result of `focusCurrentItem` when applicable.
		*/
		focusCurrentItem() {
			if (this.focusedIndex !== null && this.menuItems[this.focusedIndex]) this.$nextTick(() => this.menuItems[this.focusedIndex].focus());
		},
		/**
		* Executes the `focusSelectedItem` operation.
		* @param {any} item Input value for this method.
		* @returns {any} Returns the result of `focusSelectedItem` when applicable.
		*/
		focusSelectedItem(item) {
			if (!item || item.getAttribute("aria-disabled") === "true" || item.hasAttribute("disabled")) return;
			const index = this.menuItems.indexOf(item);
			if (index !== -1) {
				this.focusedIndex = index;
				item.focus();
			}
		},
		/**
		* Executes the `handleItemClick` operation.
		* @param {any} event Input value for this method.
		* @returns {any} Returns the result of `handleItemClick` when applicable.
		*/
		handleItemClick(event) {
			const item = event.currentTarget;
			if (item.getAttribute("aria-disabled") === "true" || item.hasAttribute("disabled")) return;
			if (item.getAttribute("aria-haspopup") === "menu") {
				window.Alpine.$data(item.closest("[x-data^=\"rzDropdownSubmenu\"]"))?.toggleSubmenu();
				return;
			}
			applyItemChoice(item, this.parentEl);
			this.open = false;
			let self = this;
			this.$nextTick(() => self.triggerEl?.focus());
		},
		/**
		* Executes the `handleItemMouseEnter` operation.
		* @param {any} event Input value for this method.
		* @returns {any} Returns the result of `handleItemMouseEnter` when applicable.
		*/
		handleItemMouseEnter(event) {
			const item = event.currentTarget;
			this.focusSelectedItem(item);
			if (item.getAttribute("aria-haspopup") !== "menu") this.closeAllSubmenus();
		},
		/**
		* Window Escape fallback. While the menu's dismissable layer is registered, the layer is
		* the single authority for Escape (CAC-014): it already closed the top layer, or a listener
		* vetoed `rz:dismiss`, and this handler must not override that decision. It only closes a
		* menu that opened without a registered layer.
		* @param {KeyboardEvent} [event]
		*/
		handleWindowEscape(event) {
			if (this._unregisterLayer || event?.defaultPrevented) return;
			if (this.open) {
				this.open = false;
				let self = this;
				this.$nextTick(() => self.triggerEl?.focus());
			}
		},
		/**
		* Executes the `handleContentTabKey` operation.
		* @returns {any} Returns the result of `handleContentTabKey` when applicable.
		*/
		handleContentTabKey() {
			if (this.open) {
				this.open = false;
				let self = this;
				this.$nextTick(() => self.triggerEl?.focus());
			}
		},
		/**
		* Executes the `handleTriggerMouseover` operation.
		* @returns {any} Returns the result of `handleTriggerMouseover` when applicable.
		*/
		handleTriggerMouseover() {
			let self = this;
			this.$nextTick(() => self.$el.firstElementChild?.focus());
		},
		/**
		* Executes the `closeAllSubmenus` operation.
		* @returns {any} Returns the result of `closeAllSubmenus` when applicable.
		*/
		closeAllSubmenus() {
			document.querySelectorAll(`[x-data^="rzDropdownSubmenu"][data-parent-id="${this.selfId}"]`).forEach((el) => window.Alpine.$data(el)?.closeSubmenu?.());
			this.isSubmenuActive = false;
		}
	};
}
/**
* Manages the state and behavior of a nested submenu.
*/
function rzDropdownSubmenu() {
	return {
		open: false,
		ariaExpanded: "false",
		parentDropdown: null,
		triggerEl: null,
		contentEl: null,
		menuItems: [],
		focusedIndex: null,
		anchor: "right-start",
		pixelOffset: 0,
		selfId: null,
		_unregisterLayer: null,
		_rovingFocus: null,
		siblingContainer: null,
		closeTimeout: null,
		closeDelay: 150,
		init() {
			if (!this.$el.id) this.$el.id = crypto.randomUUID();
			this.selfId = this.$el.id;
			const parentId = this.$el.dataset.parentId;
			if (parentId) {
				const parentEl = document.getElementById(parentId);
				if (parentEl) this.parentDropdown = window.Alpine.$data(parentEl);
			}
			if (!this.parentDropdown) {
				console.error("RzDropdownSubmenu could not find its parent RzDropdownMenu controller.");
				return;
			}
			this.triggerEl = this.$refs.subTrigger;
			this.siblingContainer = this.$el.parentElement;
			this.anchor = this.$el.dataset.subAnchor || this.anchor;
			this.pixelOffset = parseInt(this.$el.dataset.subOffset) || this.pixelOffset;
			this.$watch("open", (value) => {
				if (value) {
					this.parentDropdown.isSubmenuActive = true;
					this.$nextTick(() => {
						this.contentEl = document.getElementById(`${this.selfId}-subcontent`);
						if (!this.contentEl) return;
						this.updatePosition(this.contentEl);
						this.menuItems = Array.from(this.contentEl.querySelectorAll("[role^=\"menuitem\"]:not([disabled], [aria-disabled=\"true\"])"));
						this.registerDismissableLayer();
					});
					this.ariaExpanded = "true";
					this.triggerEl.dataset.state = "open";
				} else {
					this.focusedIndex = null;
					this.ariaExpanded = "false";
					delete this.triggerEl.dataset.state;
					this.$nextTick(() => {
						const roots = document.querySelectorAll(`[x-data^="rzDropdownSubmenu"][data-parent-id="${this.parentDropdown.selfId}"]`);
						if (!Array.from(roots).some((el) => window.Alpine.$data(el)?.open)) this.parentDropdown.isSubmenuActive = false;
					});
					this.destroyRovingFocus();
					this.unregisterDismissableLayer();
					this.contentEl = null;
				}
			});
		},
		updatePosition(contentEl) {
			if (!this.triggerEl || !contentEl) return;
			computePosition(this.triggerEl, contentEl, {
				placement: this.anchor,
				middleware: [
					offset(this.pixelOffset),
					flip(),
					shift({ padding: 8 })
				]
			}).then(({ x, y }) => {
				Object.assign(contentEl.style, {
					left: `${x}px`,
					top: `${y}px`
				});
			});
		},
		/**
		* Executes the `handleTriggerMouseEnter` operation.
		* @returns {any} Returns the result of `handleTriggerMouseEnter` when applicable.
		*/
		handleTriggerMouseEnter() {
			clearTimeout(this.closeTimeout);
			this.triggerEl.focus();
			this.openSubmenu();
		},
		/**
		* Executes the `handleTriggerMouseLeave` operation.
		* @returns {any} Returns the result of `handleTriggerMouseLeave` when applicable.
		*/
		handleTriggerMouseLeave() {
			this.closeTimeout = setTimeout(() => this.closeSubmenu(), this.closeDelay);
		},
		/**
		* Executes the `handleContentMouseEnter` operation.
		* @returns {any} Returns the result of `handleContentMouseEnter` when applicable.
		*/
		handleContentMouseEnter() {
			clearTimeout(this.closeTimeout);
		},
		/**
		* Executes the `handleContentMouseLeave` operation.
		* @returns {any} Returns the result of `handleContentMouseLeave` when applicable.
		*/
		handleContentMouseLeave() {
			const childSubmenus = this.contentEl?.querySelectorAll("[x-data^=\"rzDropdownSubmenu\"]");
			if (childSubmenus) {
				if (Array.from(childSubmenus).some((el) => window.Alpine.$data(el)?.open)) return;
			}
			this.closeTimeout = setTimeout(() => this.closeSubmenu(), this.closeDelay);
		},
		/**
		* Executes the `openSubmenu` operation.
		* @param {any} focusFirst Input value for this method.
		* @returns {any} Returns the result of `openSubmenu` when applicable.
		*/
		openSubmenu(focusFirst = false) {
			if (this.open) return;
			this.closeSiblingSubmenus();
			this.open = true;
			if (focusFirst) this.$nextTick(() => requestAnimationFrame(() => this.focusFirstItem()));
		},
		/**
		* Executes the `closeSubmenu` operation.
		* @returns {any} Returns the result of `closeSubmenu` when applicable.
		*/
		closeSubmenu() {
			(this.contentEl?.querySelectorAll("[x-data^=\"rzDropdownSubmenu\"]"))?.forEach((el) => {
				window.Alpine.$data(el)?.closeSubmenu();
			});
			this.open = false;
		},
		/**
		* Executes the `closeSiblingSubmenus` operation.
		* @returns {any} Returns the result of `closeSiblingSubmenus` when applicable.
		*/
		closeSiblingSubmenus() {
			if (!this.siblingContainer) return;
			Array.from(this.siblingContainer.children).filter((el) => el.hasAttribute("x-data") && el.getAttribute("x-data").startsWith("rzDropdownSubmenu") && el.id !== this.selfId).forEach((el) => {
				window.Alpine.$data(el)?.closeSubmenu();
			});
		},
		/**
		* Executes the `toggleSubmenu` operation.
		* @returns {any} Returns the result of `toggleSubmenu` when applicable.
		*/
		toggleSubmenu() {
			this.open ? this.closeSubmenu() : this.openSubmenu();
		},
		/**
		* Executes the `openSubmenuAndFocusFirst` operation.
		* @returns {any} Returns the result of `openSubmenuAndFocusFirst` when applicable.
		*/
		openSubmenuAndFocusFirst() {
			this.openSubmenu(true);
		},
		/**
		* Executes the `handleTriggerKeydown` operation.
		* @param {any} e Input value for this method.
		* @returns {any} Returns the result of `handleTriggerKeydown` when applicable.
		*/
		handleTriggerKeydown(e) {
			if ([
				"ArrowRight",
				"Enter",
				" "
			].includes(e.key)) {
				e.preventDefault();
				this.openSubmenuAndFocusFirst();
			}
		},
		getEnabledMenuItems() {
			if (!this.contentEl) return [];
			return Array.from(this.contentEl.querySelectorAll("[role^=\"menuitem\"]:not([disabled],[aria-disabled=\"true\"])"));
		},
		destroy() {
			this.unregisterDismissableLayer();
			this.destroyRovingFocus();
		},
		registerDismissableLayer() {
			this.unregisterDismissableLayer();
			if (!this.contentEl) return;
			this._unregisterLayer = registerDismissableLayer({
				id: this.selfId,
				root: this.contentEl,
				onDismiss: () => {
					this.open = false;
					this.$nextTick(() => this.triggerEl?.focus());
				}
			});
		},
		unregisterDismissableLayer() {
			if (this._unregisterLayer) {
				this._unregisterLayer();
				this._unregisterLayer = null;
			}
		},
		setupRovingFocus() {
			this.destroyRovingFocus();
			if (!this.contentEl) return;
			this._rovingFocus = createRovingFocusGroup(this.contentEl, {
				orientation: "vertical",
				loop: true,
				disabledItemPolicy: "skip",
				getItems: () => this.getEnabledMenuItems()
			});
			this.menuItems = this._rovingFocus.updateItems();
		},
		destroyRovingFocus() {
			if (this._rovingFocus) {
				this._rovingFocus.destroy();
				this._rovingFocus = null;
			}
		},
		/**
		* Executes the `focusNextItem` operation.
		* @returns {any} Returns the result of `focusNextItem` when applicable.
		*/
		focusNextItem() {
			if (!this.menuItems.length) return;
			this.focusedIndex = this.focusedIndex === null || this.focusedIndex >= this.menuItems.length - 1 ? 0 : this.focusedIndex + 1;
			this.focusCurrentItem();
		},
		/**
		* Executes the `focusPreviousItem` operation.
		* @returns {any} Returns the result of `focusPreviousItem` when applicable.
		*/
		focusPreviousItem() {
			if (!this.menuItems.length) return;
			this.focusedIndex = this.focusedIndex === null || this.focusedIndex <= 0 ? this.menuItems.length - 1 : this.focusedIndex - 1;
			this.focusCurrentItem();
		},
		/**
		* Executes the `focusFirstItem` operation.
		* @returns {any} Returns the result of `focusFirstItem` when applicable.
		*/
		focusFirstItem() {
			if (!this.menuItems.length) return;
			this.focusedIndex = 0;
			this.focusCurrentItem();
		},
		/**
		* Executes the `focusLastItem` operation.
		* @returns {any} Returns the result of `focusLastItem` when applicable.
		*/
		focusLastItem() {
			if (!this.menuItems.length) return;
			this.focusedIndex = this.menuItems.length - 1;
			this.focusCurrentItem();
		},
		/**
		* Executes the `focusCurrentItem` operation.
		* @returns {any} Returns the result of `focusCurrentItem` when applicable.
		*/
		focusCurrentItem() {
			if (this.focusedIndex !== null && this.menuItems[this.focusedIndex]) this.menuItems[this.focusedIndex].focus();
		},
		/**
		* Executes the `handleItemClick` operation.
		* @param {any} event Input value for this method.
		* @returns {any} Returns the result of `handleItemClick` when applicable.
		*/
		handleItemClick(event) {
			const item = event.currentTarget;
			if (item.getAttribute("aria-disabled") === "true" || item.hasAttribute("disabled")) return;
			if (item.getAttribute("aria-haspopup") === "menu") {
				window.Alpine.$data(item.closest("[x-data^=\"rzDropdownSubmenu\"]"))?.toggleSubmenu();
				return;
			}
			applyItemChoice(item, this.parentDropdown?.parentEl);
			clearTimeout(this.closeTimeout);
			this.closeSubmenu();
			this.parentDropdown.open = false;
			this.$nextTick(() => this.parentDropdown.triggerEl?.focus());
		},
		/**
		* Executes the `handleItemMouseEnter` operation.
		* @param {any} event Input value for this method.
		* @returns {any} Returns the result of `handleItemMouseEnter` when applicable.
		*/
		handleItemMouseEnter(event) {
			const item = event.currentTarget;
			if (item.getAttribute("aria-disabled") === "true" || item.hasAttribute("disabled")) return;
			const index = this.menuItems.indexOf(item);
			if (index !== -1) {
				this.focusedIndex = index;
				item.focus();
			}
			if (item.getAttribute("aria-haspopup") === "menu") window.Alpine.$data(item.closest("[x-data^=\"rzDropdownSubmenu\"]"))?.openSubmenu();
			else this.closeSiblingSubmenus();
		},
		/**
		* Executes the `handleSubmenuEscape` operation.
		* @returns {any} Returns the result of `handleSubmenuEscape` when applicable.
		*/
		handleSubmenuEscape() {
			if (this._unregisterLayer) return;
			if (this.open) {
				this.open = false;
				this.$nextTick(() => this.triggerEl?.focus());
			}
		},
		/**
		* Executes the `handleSubmenuArrowLeft` operation.
		* @returns {any} Returns the result of `handleSubmenuArrowLeft` when applicable.
		*/
		handleSubmenuArrowLeft() {
			if (this.open) {
				this.open = false;
				this.$nextTick(() => this.triggerEl?.focus());
			}
		}
	};
}
// src/js/lib/components/rzMenubar.js
function rzMenubar() {
	let menubarElement = null;
	/**
	* Dispatches `rz:menubar:checked-change` ({ type, value, checked, group }) on the item and on the
	* menubar element.
	*/
	const dispatchCheckedChange = (item, type, checked) => {
		const detail = {
			type,
			value: item.dataset.value ?? item.dataset.radioValue ?? item.textContent.trim(),
			checked,
			group: item.dataset.radioGroup ?? null
		};
		item.dispatchEvent(new CustomEvent("rz:menubar:checked-change", {
			bubbles: true,
			detail
		}));
		if (menubarElement && menubarElement.isConnected && !menubarElement.contains(item)) menubarElement.dispatchEvent(new CustomEvent("rz:menubar:checked-change", {
			bubbles: true,
			detail
		}));
	};
	return {
		currentMenuValue: "",
		currentTrigger: null,
		openPath: [],
		closeTimer: null,
		closeDelayMs: 220,
		menuTrapActive: false,
		_unregisterLayer: null,
		onDocumentPointerDown: null,
		onWindowBlur: null,
		onDocumentFocusIn: null,
		/**
		* The content of this menubar's menu `value`. Menu content is teleported to <body>, and two
		* menubars may use the same menu values ("file"), so the global lookup is limited to content
		* that names this menubar (data-menubar, rendered by MenubarContent).
		* @param {string} value
		* @returns {HTMLElement|null}
		*/
		menuContentFor(value) {
			if (!value) return null;
			const root = menubarElement ?? this.$root;
			const escape = (v) => typeof CSS !== "undefined" && CSS.escape ? CSS.escape(v) : String(v).replace(/["\\]/g, "\\$&");
			const selector = `[data-menu-content="${escape(value)}"]`;
			return root?.querySelector?.(selector) ?? (root?.id ? document.querySelector(`${selector}[data-menubar="${escape(root.id)}"]`) : null);
		},
		init() {
			menubarElement = this.$el;
			this.onDocumentPointerDown = this.handleDocumentPointerDown.bind(this);
			this.onWindowBlur = this.handleWindowBlur.bind(this);
			this.onDocumentFocusIn = this.handleDocumentFocusIn.bind(this);
			document.addEventListener("pointerdown", this.onDocumentPointerDown, true);
			document.addEventListener("focusin", this.onDocumentFocusIn, true);
			window.addEventListener("blur", this.onWindowBlur);
			this.$watch("currentMenuValue", (value) => {
				this.menuTrapActive = !!value && this.inModal();
				this.syncLayer(!!value);
				this.$nextTick(() => this.syncSubmenus());
			});
		},
		/** Whether the menubar is inside a modal dialog (an `aria-modal="true"` ancestor). */
		inModal() {
			return !!menubarElement?.closest?.("[aria-modal=\"true\"]");
		},
		/** The element in <body> that holds this menubar's teleported menus. */
		portalElement() {
			const content = this.currentMenuValue ? this.menuContentFor(this.currentMenuValue) : null;
			return content?.closest?.("[data-slot=\"menubar-portal\"]") ?? content;
		},
		/**
		* While a menu is open the menubar is a layer of the shared dismissable stack, so Escape closes
		* one level at a time (a submenu, then the menu) and never the dialog behind it.
		*/
		syncLayer(isOpen) {
			if (!isOpen) {
				this._unregisterLayer?.();
				this._unregisterLayer = null;
				return;
			}
			if (this._unregisterLayer) return;
			this.$nextTick(() => {
				const root = this.portalElement();
				if (!root || !this.currentMenuValue || this._unregisterLayer) return;
				this._unregisterLayer = registerDismissableLayer({
					id: menubarElement?.id || void 0,
					root,
					onDismiss: ({ reason, originalEvent }) => {
						if (reason === "escape") {
							this.dismissOneLevel();
							return;
						}
						if (originalEvent?.target instanceof Node && menubarElement?.contains(originalEvent.target)) return;
						this.closeMenus();
					}
				});
			});
		},
		/** Escape: close the deepest open submenu and focus its trigger, or close the menu. */
		dismissOneLevel() {
			if (this.openPath.length) {
				const subTrigger = document.getElementById(this.openPath[this.openPath.length - 1]);
				this.setOpenPath(this.openPath.slice(0, -1));
				subTrigger?.focus();
				return;
			}
			this.closeAndFocusTrigger();
		},
		/**
		* Closes the menus and returns focus to the trigger. Inside a modal dialog the menu's focus trap
		* is released when Alpine next applies state, and until then it would pull focus back into the
		* menu, so focus the trigger after that.
		*/
		closeAndFocusTrigger() {
			const trigger = this.currentTrigger;
			const nested = this.menuTrapActive;
			this.closeMenus();
			if (!trigger) return;
			if (nested) this.$nextTick(() => trigger.focus());
			else trigger.focus();
		},
		destroy() {
			this._unregisterLayer?.();
			this._unregisterLayer = null;
			document.removeEventListener("pointerdown", this.onDocumentPointerDown, true);
			document.removeEventListener("focusin", this.onDocumentFocusIn, true);
			window.removeEventListener("blur", this.onWindowBlur);
		},
		isMenuOpen() {
			const value = this.$el.dataset.menuContent;
			return this.currentMenuValue !== "" && value === this.currentMenuValue;
		},
		isSubmenuOpen() {
			const ownerId = this.$el.dataset.submenuOwner;
			return !!ownerId && this.openPath.includes(ownerId);
		},
		setTriggerState(trigger, isOpen) {
			if (!trigger) return;
			trigger.dataset.state = isOpen ? "open" : "closed";
			trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
		},
		commonPrefixLen(a, b) {
			let i = 0;
			while (i < a.length && i < b.length && a[i] === b[i]) i++;
			return i;
		},
		setOpenPath(newPath) {
			const normalizedPath = Array.isArray(newPath) ? newPath.filter(Boolean) : [];
			const prefix = this.commonPrefixLen(this.openPath, normalizedPath);
			if (prefix !== this.openPath.length || prefix !== normalizedPath.length) {
				this.openPath = normalizedPath;
				this.$nextTick(() => this.syncSubmenus());
			}
		},
		openMenu(value, trigger) {
			if (!value) return;
			this.cancelCloseAll();
			if (this.currentTrigger && this.currentTrigger !== trigger) this.setTriggerState(this.currentTrigger, false);
			this.currentMenuValue = value;
			this.currentTrigger = trigger;
			this.setTriggerState(trigger, true);
			this.setOpenPath([]);
			this.$nextTick(() => {
				const menuContent = this.menuContentFor(value);
				if (!menuContent || !trigger) return;
				computePosition(trigger, menuContent, {
					placement: "bottom-start",
					middleware: [
						offset(4),
						flip(),
						shift({ padding: 8 })
					]
				}).then(({ x, y }) => {
					Object.assign(menuContent.style, {
						left: `${x}px`,
						top: `${y}px`
					});
				});
			});
		},
		focusFirstMenuItem(value) {
			(this.menuContentFor(value)?.querySelector("[role^=\"menuitem\"]:not([disabled]):not([aria-disabled=\"true\"])"))?.focus();
		},
		/**
		* Focuses the first item of menu `value`. Inside a modal dialog the portal's nested trap starts
		* a little after the menu opens; retry until focus stays in the menu.
		*/
		enterMenu(value) {
			if (!this.menuTrapActive) {
				this.focusFirstMenuItem(value);
				return;
			}
			focusInsideNestedTrap({
				container: () => this.menuContentFor(value),
				focus: () => this.focusFirstMenuItem(value),
				isOpen: () => this.currentMenuValue === value
			});
		},
		/** The enabled items of one menu, without the items of its submenus. */
		menuItemsOf(menu) {
			if (!menu) return [];
			return Array.from(menu.querySelectorAll("[role^=\"menuitem\"]")).filter((item) => item.closest("[role=\"menu\"]") === menu && !item.hasAttribute("disabled") && item.getAttribute("aria-disabled") !== "true");
		},
		/** Opens the menubar menu before or after the open one and focuses its first item. */
		moveToAdjacentMenu(direction) {
			const triggers = Array.from(menubarElement?.querySelectorAll("[data-slot=\"menubar-trigger\"]") ?? []);
			const currentIndex = triggers.indexOf(this.currentTrigger);
			if (currentIndex < 0 || triggers.length < 2) return;
			const next = triggers[(currentIndex + direction + triggers.length) % triggers.length];
			const value = this.getMenuValueFromTrigger(next);
			if (!value) return;
			this.openMenu(value, next);
			this.$nextTick(() => this.enterMenu(value));
		},
		closeMenus() {
			this.cancelCloseAll();
			this.currentMenuValue = "";
			this.setTriggerState(this.currentTrigger, false);
			this.currentTrigger = null;
			this.setOpenPath([]);
		},
		getMenuValueFromTrigger(trigger) {
			return trigger?.dataset?.menuValue ?? trigger?.closest("[data-menu-value]")?.dataset?.menuValue ?? "";
		},
		handleTriggerPointerDown(event) {
			if (event.button !== 0 || event.ctrlKey) return;
			const trigger = event.currentTarget;
			const value = this.getMenuValueFromTrigger(trigger);
			if (this.currentMenuValue === value) this.closeMenus();
			else this.openMenu(value, trigger);
			event.preventDefault();
		},
		handleTriggerPointerEnter(event) {
			if (!this.currentMenuValue) return;
			const trigger = event.currentTarget;
			const value = this.getMenuValueFromTrigger(trigger);
			if (value && value !== this.currentMenuValue) this.openMenu(value, trigger);
		},
		handleTriggerKeydown(event) {
			const trigger = event.currentTarget;
			const value = this.getMenuValueFromTrigger(trigger);
			if ([
				"Enter",
				" ",
				"ArrowDown"
			].includes(event.key)) {
				this.openMenu(value, trigger);
				event.preventDefault();
				this.$nextTick(() => requestAnimationFrame(() => this.enterMenu(value)));
				return;
			}
			if (["ArrowRight", "ArrowLeft"].includes(event.key)) {
				const triggers = Array.from(this.$root.querySelectorAll("[data-slot=\"menubar-trigger\"]"));
				const currentIndex = triggers.indexOf(trigger);
				if (currentIndex < 0) return;
				const nextTrigger = triggers[event.key === "ArrowRight" ? (currentIndex + 1) % triggers.length : (currentIndex - 1 + triggers.length) % triggers.length];
				if (!nextTrigger) return;
				nextTrigger.focus();
				if (this.currentMenuValue) this.openMenu(this.getMenuValueFromTrigger(nextTrigger), nextTrigger);
				event.preventDefault();
			}
		},
		/**
		* Keyboard in an open menu (APG menubar). Escape is handled by the dismissable layer (syncLayer).
		* Keys a submenu already handled (prevented) are left alone.
		*/
		handleContentKeydown(event) {
			if (event.defaultPrevented) return;
			const menu = event.currentTarget;
			const items = this.menuItemsOf(menu);
			const index = items.indexOf(document.activeElement);
			switch (event.key) {
				case "ArrowDown":
					items[index < 0 || index >= items.length - 1 ? 0 : index + 1]?.focus();
					break;
				case "ArrowUp":
					items[index <= 0 ? items.length - 1 : index - 1]?.focus();
					break;
				case "Home":
					items[0]?.focus();
					break;
				case "End":
					items[items.length - 1]?.focus();
					break;
				case "ArrowRight":
					this.moveToAdjacentMenu(1);
					break;
				case "ArrowLeft":
					this.moveToAdjacentMenu(-1);
					break;
				case "Tab":
					if (this.menuTrapActive) {
						this.closeAndFocusTrigger();
						break;
					}
					this.currentTrigger?.focus();
					this.closeMenus();
					return;
				default: return;
			}
			event.preventDefault();
		},
		handleItemMouseEnter(event) {
			const item = event.currentTarget;
			if (!item || item.hasAttribute("disabled") || item.getAttribute("aria-disabled") === "true") return;
			item.dataset.highlighted = "";
			item.focus();
			const itemPath = this.buildPathToSubTrigger(item);
			this.setOpenPath(itemPath);
		},
		handleItemMouseLeave(event) {
			const item = event.currentTarget;
			if (!item) return;
			delete item.dataset.highlighted;
			if (document.activeElement === item) item.blur();
		},
		handleItemClick(event) {
			const item = event.currentTarget;
			if (item.hasAttribute("disabled") || item.getAttribute("aria-disabled") === "true") return;
			if (item.getAttribute("aria-haspopup") === "menu") return;
			this.closeAndFocusTrigger();
		},
		toggleCheckboxItem(event) {
			const item = event.currentTarget;
			const checked = item.getAttribute("data-state") === "checked";
			item.setAttribute("data-state", checked ? "unchecked" : "checked");
			item.setAttribute("aria-checked", checked ? "false" : "true");
			dispatchCheckedChange(item, "checkbox", !checked);
		},
		selectRadioItem(event) {
			const item = event.currentTarget;
			const group = item.getAttribute("data-radio-group");
			if (!group) return;
			const wasChecked = item.getAttribute("aria-checked") === "true";
			(this.$el.closest(`[role="group"][data-radio-group="${group}"]`)?.querySelectorAll(`[role="menuitemradio"][data-radio-group="${group}"]`) ?? []).forEach((candidate) => {
				candidate.setAttribute("data-state", "unchecked");
				candidate.setAttribute("aria-checked", "false");
			});
			item.setAttribute("data-state", "checked");
			item.setAttribute("aria-checked", "true");
			if (!wasChecked) dispatchCheckedChange(item, "radio", true);
		},
		buildPathToSubTrigger(element) {
			const path = [];
			let currentSub = element.closest("[data-slot=\"menubar-sub\"]");
			while (currentSub) {
				const subTrigger = currentSub.querySelector(":scope > [data-slot=\"menubar-sub-trigger\"]");
				if (!subTrigger?.id) break;
				path.unshift(subTrigger.id);
				currentSub = currentSub.parentElement?.closest("[data-slot=\"menubar-sub\"]") ?? null;
			}
			return path;
		},
		handleSubTriggerPointerEnter(event) {
			if (!this.currentMenuValue) return;
			this.cancelCloseAll();
			const trigger = event.currentTarget;
			const newPath = this.buildPathToSubTrigger(trigger);
			this.setOpenPath(newPath);
		},
		handleSubTriggerClick(event) {
			const trigger = event.currentTarget;
			const newPath = this.buildPathToSubTrigger(trigger);
			const isOpen = this.openPath.length === newPath.length && this.openPath.every((value, index) => value === newPath[index]);
			this.setOpenPath(isOpen ? newPath.slice(0, -1) : newPath);
		},
		handleSubTriggerKeyRight(event) {
			this.handleSubTriggerPointerEnter(event);
			this.$nextTick(() => {
				(event.currentTarget.closest("[data-slot=\"menubar-sub\"]")?.querySelector("[data-slot=\"menubar-sub-content\"] [role^=\"menuitem\"]"))?.focus();
			});
		},
		focusNextItem(event) {
			const items = Array.from(event.currentTarget.querySelectorAll("[role^=\"menuitem\"]"));
			if (!items.length) return;
			const currentIndex = items.indexOf(document.activeElement);
			items[currentIndex < 0 || currentIndex >= items.length - 1 ? 0 : currentIndex + 1]?.focus();
		},
		focusPreviousItem(event) {
			const items = Array.from(event.currentTarget.querySelectorAll("[role^=\"menuitem\"]"));
			if (!items.length) return;
			const currentIndex = items.indexOf(document.activeElement);
			items[currentIndex <= 0 ? items.length - 1 : currentIndex - 1]?.focus();
		},
		handleSubContentLeftKey(event) {
			const trigger = event.currentTarget.closest("[data-slot=\"menubar-sub\"]")?.querySelector(":scope > [data-slot=\"menubar-sub-trigger\"]");
			if (!trigger) return;
			const path = this.buildPathToSubTrigger(trigger);
			this.setOpenPath(path.slice(0, -1));
			trigger.focus();
		},
		syncSubmenus() {
			((this.currentMenuValue ? this.menuContentFor(this.currentMenuValue) : null)?.querySelectorAll("[data-slot=\"menubar-sub\"]") ?? []).forEach((subRoot) => {
				const trigger = subRoot.querySelector(":scope > [data-slot=\"menubar-sub-trigger\"]");
				const content = subRoot.querySelector(":scope > [data-slot=\"menubar-sub-content\"]");
				const triggerId = trigger?.id;
				const isOpen = !!triggerId && this.openPath.includes(triggerId);
				this.setTriggerState(trigger, isOpen);
				if (content) {
					content.hidden = !isOpen;
					content.style.display = isOpen ? "" : "none";
					content.dataset.state = isOpen ? "open" : "closed";
					if (isOpen && trigger) computePosition(trigger, content, {
						placement: "right-start",
						middleware: [
							offset(4),
							flip(),
							shift({ padding: 8 })
						]
					}).then(({ x, y }) => {
						Object.assign(content.style, {
							left: `${x}px`,
							top: `${y}px`
						});
					});
				}
			});
		},
		scheduleCloseAll() {
			this.cancelCloseAll();
			this.closeTimer = setTimeout(() => {
				this.closeMenus();
			}, this.closeDelayMs);
		},
		cancelCloseAll() {
			if (this.closeTimer) {
				clearTimeout(this.closeTimer);
				this.closeTimer = null;
			}
		},
		handleDocumentPointerDown(event) {
			const target = event.target;
			if (target instanceof Node && this.$el.contains(target)) return;
			const openMenuContent = this.currentMenuValue ? this.menuContentFor(this.currentMenuValue) : null;
			if (target instanceof Node && openMenuContent?.contains(target)) return;
			this.closeMenus();
		},
		handleDocumentFocusIn(event) {
			const target = event.target;
			if (!(target instanceof Node)) return;
			if (this.$el.contains(target)) return;
			if ((this.currentMenuValue ? this.menuContentFor(this.currentMenuValue) : null)?.contains(target)) return;
			this.closeMenus();
		},
		handleWindowBlur() {
			this.closeMenus();
		}
	};
}
// src/js/lib/components/rzNavigationMenu.js
function rzNavigationMenu() {
	return {
		activeItemId: null,
		open: false,
		closeTimeout: null,
		prevIndex: null,
		list: null,
		isClosing: false,
		viewport: null,
		indicator: null,
		_topLevelItems() {
			if (!this.list) return [];
			return Array.from(this.list.querySelectorAll("[data-slot=\"navigation-menu-item\"]")).filter((item) => item.parentElement === this.list);
		},
		_contentForItem(item) {
			if (!item) return null;
			const child = Array.from(item.children ?? []).find((candidate) => candidate.getAttribute?.("data-slot") === "navigation-menu-content");
			if (child) return child;
			const id = Array.from(item.children ?? []).find((candidate) => candidate.getAttribute?.("data-slot") === "navigation-menu-trigger")?.getAttribute?.("aria-controls");
			return id ? document.getElementById(id) : null;
		},
		_topLevelControlForItem(item) {
			const content = this._contentForItem(item);
			return Array.from(item.querySelectorAll("[data-slot=\"navigation-menu-trigger\"], [data-slot=\"navigation-menu-link\"]")).find((candidate) => !content?.contains(candidate)) ?? null;
		},
		_topLevelControls() {
			return this._topLevelItems().map((item) => this._topLevelControlForItem(item)).filter(Boolean);
		},
		_triggerIndex(id) {
			const content = this._contentEl(id);
			if (!content) return -1;
			const control = this._topLevelControlForItem(this._itemForContent(content));
			return this._topLevelControls().findIndex((item) => item === control);
		},
		_controlEl(id) {
			const content = this._contentEl(id);
			return this.$refs[`trigger_${id}`] ?? (content ? this._topLevelControlForItem(this._itemForContent(content)) : null);
		},
		_itemForContent(content) {
			return content._rzHome ?? content.closest("[data-slot=\"navigation-menu-item\"]");
		},
		_contentEl(id) {
			return document.getElementById(`${id}-content`);
		},
		_isEditableTarget(target) {
			if (!target || target.nodeType !== 1) return false;
			const tagName = target.tagName?.toLowerCase();
			return target.isContentEditable || [
				"input",
				"select",
				"textarea"
			].includes(tagName);
		},
		_contextFromTarget(target) {
			if (!target || !this.list || this._isEditableTarget(target)) return null;
			if (target.closest?.("[data-slot=\"navigation-menu-content\"]")) return null;
			const control = target.closest?.("[data-slot=\"navigation-menu-trigger\"], [data-slot=\"navigation-menu-link\"]");
			if (!control || !this.list.contains(control)) return null;
			const item = this._topLevelItems().find((candidate) => candidate.contains(control));
			if (!item) return null;
			const content = this._contentForItem(item);
			if (content?.contains(control)) return null;
			const controls = this._topLevelControls();
			const index = controls.findIndex((candidate) => candidate === control);
			if (index < 0) return null;
			return {
				control,
				item,
				content,
				controls,
				index
			};
		},
		_focusContent(content) {
			if (!content) return;
			if (focusFirst(content)) return;
			if (!content.hasAttribute("tabindex")) content.setAttribute("tabindex", "-1");
			content.focus?.();
		},
		init() {
			this.$el.querySelectorAll("[data-popover]").forEach((el) => {
				el.style.display = "none";
			});
			this.$nextTick(() => {
				this.list = this.$refs.list;
				this.viewport = this.$refs.viewport ?? null;
				this.indicator = this.$refs.indicator ?? null;
			});
		},
		_usesViewport() {
			return !!this.viewport;
		},
		_moveToViewport(content) {
			if (!this.viewport || content.parentElement === this.viewport) return;
			if (!content._rzHome) content._rzHome = content.parentElement;
			this.viewport.appendChild(content);
		},
		_returnHome(content) {
			const home = content?._rzHome;
			if (home && content.parentElement !== home) home.appendChild(content);
		},
		_afterExit(el, callback) {
			let finished = false;
			const onEnd = (e) => {
				if (e.target === el) finish();
			};
			const finish = () => {
				if (finished) return;
				finished = true;
				el.removeEventListener?.("animationend", onEnd);
				callback();
			};
			el.addEventListener?.("animationend", onEnd);
			setTimeout(finish, 350);
		},
		_hideLater(content, id) {
			this._afterExit(content, () => {
				if (this.open && this.activeItemId === id) return;
				content.style.display = "none";
				this._returnHome(content);
			});
		},
		_sizeViewport(content) {
			if (!this.viewport || !content) return;
			content.style.width = "max-content";
			this.viewport.style.setProperty("--radix-navigation-menu-viewport-width", `${content.offsetWidth}px`);
			content.style.width = "";
			this.viewport.style.setProperty("--radix-navigation-menu-viewport-height", `${content.offsetHeight}px`);
		},
		_showViewport() {
			if (!this.viewport) return;
			this.viewport.hidden = false;
			this.viewport.dataset.state = "open";
		},
		_hideViewport() {
			const viewport = this.viewport;
			if (!viewport) return;
			viewport.dataset.state = "closed";
			this._afterExit(viewport, () => {
				if (!this.open) viewport.hidden = true;
			});
		},
		_placeIndicator(control) {
			const indicator = this.indicator;
			if (!indicator || !control) return;
			const origin = indicator.offsetParent ?? indicator.parentElement;
			const left = control.getBoundingClientRect().left - (origin?.getBoundingClientRect().left ?? 0);
			indicator.style.width = `${control.offsetWidth}px`;
			indicator.style.transform = `translateX(${left}px)`;
			indicator.hidden = false;
			indicator.dataset.state = "visible";
		},
		_hideIndicator() {
			const indicator = this.indicator;
			if (!indicator) return;
			indicator.dataset.state = "hidden";
			this._afterExit(indicator, () => {
				if (!this.open) indicator.hidden = true;
			});
		},
		_handleViewportTab(e) {
			if (!this._usesViewport() || !this.open || !this.activeItemId) return false;
			const content = this._contentEl(this.activeItemId);
			const control = this._controlEl(this.activeItemId);
			if (!content || !control) return false;
			const target = e.target ?? document.activeElement;
			const focusables = getFocusableElements(content);
			if (target === control && !e.shiftKey) {
				if (!focusables.length) return false;
				e.preventDefault();
				focusables[0].focus();
				return true;
			}
			if (!content.contains(target) || !focusables.length) return false;
			if (e.shiftKey && target === focusables[0]) {
				e.preventDefault();
				control.focus();
				return true;
			}
			if (!e.shiftKey && target === focusables[focusables.length - 1]) {
				const controls = this._topLevelControls();
				const next = controls[controls.indexOf(control) + 1];
				if (!next) return false;
				e.preventDefault();
				next.focus();
				this.closeMenu();
				return true;
			}
			return false;
		},
		toggleActive(e) {
			const id = e.currentTarget.getAttribute("x-ref").replace("trigger_", "");
			this.activeItemId === id && this.open ? this.closeMenu() : this.openMenu(id);
		},
		handleKeydown(e) {
			if (e?.key === "Tab") {
				this._handleViewportTab(e);
				return;
			}
			if (!e || e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "ArrowDown") return;
			const target = e.target ?? document.activeElement;
			const context = this._contextFromTarget(target);
			if (!context) return;
			if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
				e.preventDefault();
				const direction = e.key === "ArrowLeft" ? -1 : 1;
				const nextIndex = (context.index + direction + context.controls.length) % context.controls.length;
				context.controls[nextIndex]?.focus?.();
				return;
			}
			if (!context.content) return;
			const id = context.content.getAttribute("data-item-id");
			if (!id) return;
			e.preventDefault();
			this.openMenu(id);
			this.$nextTick(() => {
				requestAnimationFrame(() => this._focusContent(context.content));
			});
		},
		/**
		* Executes the `handleTriggerEnter` operation.
		* @param {any} e Input value for this method.
		* @returns {any} Returns the result of `handleTriggerEnter` when applicable.
		*/
		handleTriggerEnter(e) {
			const id = e.currentTarget.getAttribute("x-ref").replace("trigger_", "");
			this.cancelClose();
			if (this.activeItemId !== id && !this.isClosing) requestAnimationFrame(() => this.openMenu(id));
		},
		/**
		* Executes the `handleItemEnter` operation.
		* @param {any} e Input value for this method.
		* @returns {any} Returns the result of `handleItemEnter` when applicable.
		*/
		handleItemEnter(e) {
			const item = e.currentTarget;
			if (!item) return;
			this.cancelClose();
			const trigger = item.querySelector("[x-ref^=\"trigger_\"]");
			if (trigger) {
				const id = trigger.getAttribute("x-ref").replace("trigger_", "");
				if (this.activeItemId !== id && !this.isClosing) requestAnimationFrame(() => this.openMenu(id));
			} else if (this.open && !this.isClosing) this.closeMenu();
		},
		/**
		* Executes the `handleContentEnter` operation.
		* @returns {any} Returns the result of `handleContentEnter` when applicable.
		*/
		handleContentEnter() {
			this.cancelClose();
		},
		/**
		* Executes the `scheduleClose` operation.
		* @returns {any} Returns the result of `scheduleClose` when applicable.
		*/
		scheduleClose() {
			if (this.isClosing || this.closeTimeout) return;
			this.closeTimeout = setTimeout(() => this.closeMenu(), 150);
		},
		/**
		* Executes the `cancelClose` operation.
		* @returns {any} Returns the result of `cancelClose` when applicable.
		*/
		cancelClose() {
			if (this.closeTimeout) {
				clearTimeout(this.closeTimeout);
				this.closeTimeout = null;
			}
			this.isClosing = false;
		},
		openMenu(id) {
			this.cancelClose();
			this.isClosing = false;
			const newIdx = this._triggerIndex(id);
			const dir = newIdx > (this.prevIndex ?? newIdx) ? "end" : "start";
			const isFirstOpen = this.prevIndex === null;
			if (this.open && this.activeItemId && this.activeItemId !== id) {
				const oldTrig = this.$refs[`trigger_${this.activeItemId}`];
				if (oldTrig) {
					oldTrig.setAttribute("aria-expanded", "false");
					oldTrig.dataset.state = "closed";
				}
				const oldId = this.activeItemId;
				const oldEl = this._contentEl(oldId);
				if (oldEl) {
					const outgoingDirection = dir === "end" ? "start" : "end";
					oldEl.setAttribute("data-motion", `to-${outgoingDirection}`);
					this._hideLater(oldEl, oldId);
				}
			}
			this.activeItemId = id;
			this.open = true;
			this.prevIndex = newIdx;
			const newTrig = this.$refs[`trigger_${id}`];
			const newControl = this._controlEl(id);
			const newContentEl = this._contentEl(id);
			if (!newControl || !newContentEl) return;
			if (this._usesViewport()) {
				this._moveToViewport(newContentEl);
				Object.assign(newContentEl.style, {
					left: "",
					top: "",
					visibility: ""
				});
				newContentEl.style.display = "block";
				this._showViewport();
				this._sizeViewport(newContentEl);
			} else {
				this.list?.querySelectorAll?.("[data-slot=\"navigation-menu-content\"]").forEach((panel) => {
					if (panel !== newContentEl && panel.style.display !== "none") panel.style.display = "none";
				});
				newContentEl.style.visibility = "hidden";
				computePosition(newControl, newContentEl, {
					placement: "bottom-start",
					middleware: [
						offset(6),
						flip(),
						shift({ padding: 8 })
					]
				}).then(({ x, y }) => {
					Object.assign(newContentEl.style, {
						left: `${x}px`,
						top: `${y}px`,
						visibility: ""
					});
				}).catch(() => {
					newContentEl.style.visibility = "";
				});
				newContentEl.style.display = "block";
			}
			this._placeIndicator(newControl);
			if (isFirstOpen) newContentEl.setAttribute("data-motion", "fade-in");
			else newContentEl.setAttribute("data-motion", `from-${dir}`);
			this.$nextTick(() => {
				if (newTrig) {
					newTrig.setAttribute("aria-expanded", "true");
					newTrig.dataset.state = "open";
				}
			});
		},
		/**
		* Executes the `closeMenu` operation.
		* @returns {any} Returns the result of `closeMenu` when applicable.
		*/
		closeMenu(e = null) {
			if (!this.open || this.isClosing) return;
			this.isClosing = true;
			this.cancelClose();
			const activeId = this.activeItemId;
			const shouldRestoreFocus = !!(e && e.type === "keydown" && e.key === "Escape");
			if (!activeId) {
				this.isClosing = false;
				return;
			}
			const trig = this.$refs[`trigger_${activeId}`];
			if (trig) {
				trig.setAttribute("aria-expanded", "false");
				trig.dataset.state = "closed";
			}
			const contentEl = this._contentEl(activeId);
			if (contentEl) {
				contentEl.setAttribute("data-motion", "fade-out");
				this._hideLater(contentEl, activeId);
			}
			this._hideViewport();
			this._hideIndicator();
			if (shouldRestoreFocus && trig && document.activeElement && contentEl && contentEl.contains(document.activeElement)) trig.focus();
			this.open = false;
			this.activeItemId = null;
			this.prevIndex = null;
			setTimeout(() => {
				this.isClosing = false;
			}, 150);
		}
	};
}
// src/js/lib/components/rzContextMenu.js
var ITEM_SELECTOR = "[role=\"menuitem\"], [role=\"menuitemcheckbox\"], [role=\"menuitemradio\"]";
var LONG_PRESS_MS = 700;
/**
* Context menu (shadcn/ui Context Menu, Radix ContextMenu, APG Menu pattern). A right-click, the
* ContextMenu key, Shift+F10 or a 700ms touch press on the trigger opens the menu at the pointer.
* The menu and its submenus are teleported to <body>, positioned with Floating UI, and driven here
* through delegated listeners: the Razor parts carry ARIA and data attributes only.
*
* Focus moves to the menu when it opens. Arrow keys, Home and End move between enabled items,
* typing a letter jumps to the next item that starts with it, Enter and Space choose the focused
* item, ArrowRight opens a submenu and ArrowLeft closes it. Escape closes every open menu and
* returns focus to where it was; an outside click closes the menu without moving focus back.
*/
function itemText(item) {
	if (item.dataset.textValue) return item.dataset.textValue;
	return Array.from(item.childNodes).filter((node) => !(node.nodeType === 1 && node.getAttribute("data-slot") === "context-menu-shortcut")).map((node) => node.textContent).join("").replace(/\s+/g, " ").trim();
}
function rzContextMenu() {
	let root = null;
	let trigger = null;
	let content = null;
	let listeners = [];
	let destroyed = false;
	let longPressTimer = null;
	let restoreFocusTo = null;
	let unregisterLayer = null;
	let grace = null;
	const scrollOwner = {};
	const openSubs = /* @__PURE__ */ new Map();
	const typeaheads = /* @__PURE__ */ new WeakMap();
	const listen = (target, type, handler, options) => {
		target.addEventListener(type, handler, options);
		listeners.push(() => target.removeEventListener(type, handler, options));
	};
	const isDisabled = (item) => item.getAttribute("aria-disabled") === "true" || item.hasAttribute("data-disabled");
	const menuOf = (el) => el?.closest?.("[role=\"menu\"]") ?? null;
	return {
		/** Whether the menu is open (read-only; a right-click on the trigger opens it, `hide()` closes it). */
		open: false,
		init() {
			root = this.$el;
			trigger = Array.from(root.querySelectorAll("[data-context-menu-trigger]")).find((el) => el.closest("[x-data=\"rzContextMenu\"]") === root) ?? null;
			this.$nextTick(() => {
				if (destroyed) return;
				content = root.dataset.contentId ? document.getElementById(root.dataset.contentId) : null;
				this.bind();
			});
		},
		destroy() {
			destroyed = true;
			clearTimeout(longPressTimer);
			openSubs.forEach((entry) => entry.unregister?.());
			openSubs.clear();
			unregisterLayer?.();
			unregisterLayer = null;
			releaseScrollLock(scrollOwner);
			listeners.forEach((remove) => remove());
			listeners = [];
		},
		/** Closes the menu and any open submenus. */
		hide() {
			this.close(true);
		},
		bind() {
			if (!trigger || !content) return;
			listen(trigger, "contextmenu", (event) => this.onContextMenu(event));
			listen(trigger, "pointerdown", (event) => this.onTriggerPointerDown(event));
			[
				"pointermove",
				"pointerup",
				"pointercancel"
			].forEach((type) => listen(trigger, type, (event) => {
				if (event.pointerType !== "mouse") this.cancelLongPress();
			}));
			this.menus().forEach((menu) => this.bindMenu(menu));
		},
		bindMenu(menu) {
			listen(menu, "keydown", (event) => this.onMenuKeyDown(event, menu));
			listen(menu, "click", (event) => this.onMenuClick(event, menu));
			listen(menu, "pointermove", (event) => this.onMenuPointerMove(event, menu));
			listen(menu, "pointerout", (event) => this.onMenuPointerOut(event, menu));
			listen(menu, "contextmenu", (event) => event.preventDefault());
			listen(menu, "animationend", () => this.afterAnimation(menu));
		},
		onContextMenu(event) {
			if (trigger.hasAttribute("data-disabled")) return;
			event.preventDefault();
			this.cancelLongPress();
			const fromKeyboard = event.button !== 2 && event.clientX === 0 && event.clientY === 0;
			const rect = trigger.getBoundingClientRect();
			const point = fromKeyboard ? {
				x: rect.left,
				y: rect.top
			} : {
				x: event.clientX,
				y: event.clientY
			};
			this.openAt(point);
		},
		onTriggerPointerDown(event) {
			if (event.pointerType === "mouse" || trigger.hasAttribute("data-disabled")) return;
			this.cancelLongPress();
			const point = {
				x: event.clientX,
				y: event.clientY
			};
			longPressTimer = setTimeout(() => {
				longPressTimer = null;
				this.openAt(point);
			}, LONG_PRESS_MS);
		},
		cancelLongPress() {
			clearTimeout(longPressTimer);
			longPressTimer = null;
		},
		openAt(point) {
			if (destroyed || !content) return;
			if (this.open) this.closeSubsOf(content);
			else {
				const active = document.activeElement;
				restoreFocusTo = active && active !== document.body ? active : null;
				this.open = true;
				this.setState(content, "open");
				trigger.dataset.state = "open";
				content.hidden = false;
				acquireScrollLock(scrollOwner);
				unregisterLayer = registerDismissableLayer({
					id: root.id || void 0,
					root: content,
					onDismiss: ({ originalEvent }) => this.close(originalEvent?.type === "keydown")
				});
				this.dispatch("open-change", { open: true });
			}
			this.positionMenu(content, this.pointReference(point), "right-start", 2);
			content.focus({ preventScroll: true });
		},
		close(restoreFocus) {
			if (!this.open || !content) return;
			this.closeSubsOf(content);
			grace = null;
			this.open = false;
			this.setState(content, "closed");
			trigger.dataset.state = "closed";
			unregisterLayer?.();
			unregisterLayer = null;
			releaseScrollLock(scrollOwner);
			if (!this.hasAnimation(content)) this.afterAnimation(content);
			if (restoreFocus && restoreFocusTo?.isConnected) restoreFocusTo.focus({ preventScroll: true });
			restoreFocusTo = null;
			this.dispatch("open-change", { open: false });
		},
		setState(menu, state) {
			menu.dataset.state = state;
		},
		afterAnimation(menu) {
			if (menu.dataset.state !== "closed") return;
			menu.hidden = true;
		},
		hasAnimation(menu) {
			const style = getComputedStyle(menu);
			return style.animationName !== "none" && parseFloat(style.animationDuration) > 0;
		},
		subContentOf(subTrigger) {
			const id = subTrigger.getAttribute("aria-controls");
			return id ? document.getElementById(id) : null;
		},
		openSub(subTrigger, focusFirst) {
			const sub = this.subContentOf(subTrigger);
			if (!sub || isDisabled(subTrigger)) return;
			const parentMenu = menuOf(subTrigger);
			openSubs.forEach((entry, openSub) => {
				if (openSub !== sub && entry.parent === parentMenu) this.closeSub(openSub);
			});
			if (!openSubs.has(sub)) {
				subTrigger.setAttribute("aria-expanded", "true");
				subTrigger.dataset.state = "open";
				this.setState(sub, "open");
				sub.hidden = false;
				const entry = {
					trigger: subTrigger,
					parent: parentMenu,
					unregister: null
				};
				openSubs.set(sub, entry);
				entry.unregister = registerDismissableLayer({
					id: sub.id || void 0,
					root: sub,
					onDismiss: ({ originalEvent }) => {
						if (originalEvent?.type === "keydown" || !this.menus().some((menu) => menu.contains(originalEvent?.target))) this.close(originalEvent?.type === "keydown");
						else this.closeSub(sub);
					}
				});
			}
			this.positionMenu(sub, subTrigger, "right-start", 0).then(() => {
				if (focusFirst) this.focusItem(sub, this.items(sub)[0]);
			});
		},
		closeSub(sub) {
			const entry = openSubs.get(sub);
			if (!entry) return;
			this.closeSubsOf(sub);
			openSubs.delete(sub);
			entry.unregister?.();
			entry.trigger.setAttribute("aria-expanded", "false");
			entry.trigger.dataset.state = "closed";
			this.setState(sub, "closed");
			if (!this.hasAnimation(sub)) this.afterAnimation(sub);
		},
		closeSubsOf(menu) {
			Array.from(openSubs.entries()).filter(([, entry]) => entry.parent === menu).forEach(([sub]) => this.closeSub(sub));
		},
		onMenuPointerMove(event, menu) {
			if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
			if (grace && grace.menu === menu) {
				if (Date.now() < grace.until && this.inPolygon({
					x: event.clientX,
					y: event.clientY
				}, grace.polygon)) return;
				grace = null;
			}
			const item = event.target.closest?.(ITEM_SELECTOR);
			if (!item || menuOf(item) !== menu) return;
			if (isDisabled(item)) {
				if (document.activeElement !== menu) menu.focus({ preventScroll: true });
				return;
			}
			if (document.activeElement !== item) item.focus({ preventScroll: true });
			if (item.getAttribute("aria-haspopup") === "menu") this.openSub(item, false);
			else this.closeSubsOf(menu);
		},
		onMenuPointerOut(event, menu) {
			if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
			const item = event.target.closest?.(ITEM_SELECTOR);
			if (!item || menuOf(item) !== menu || item.contains(event.relatedTarget)) return;
			if (item.getAttribute("aria-haspopup") === "menu") {
				const sub = this.subContentOf(item);
				if (sub && openSubs.has(sub)) {
					grace = {
						menu,
						until: Date.now() + 300,
						polygon: this.gracePolygon(event, sub)
					};
					return;
				}
			}
			if (document.activeElement === item) menu.focus({ preventScroll: true });
		},
		gracePolygon(event, sub) {
			const rect = sub.getBoundingClientRect();
			const toRight = (sub.dataset.side || "right") === "right";
			const x = event.clientX + (toRight ? -5 : 5);
			const edge = toRight ? rect.left : rect.right;
			const far = toRight ? rect.right : rect.left;
			return [
				{
					x,
					y: event.clientY
				},
				{
					x: edge,
					y: rect.top
				},
				{
					x: far,
					y: rect.top
				},
				{
					x: far,
					y: rect.bottom
				},
				{
					x: edge,
					y: rect.bottom
				}
			];
		},
		inPolygon(point, polygon) {
			let inside = false;
			for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
				const a = polygon[i];
				const b = polygon[j];
				if (a.y > point.y !== b.y > point.y && point.x < (b.x - a.x) * (point.y - a.y) / (b.y - a.y) + a.x) inside = !inside;
			}
			return inside;
		},
		onMenuKeyDown(event, menu) {
			const item = event.target.closest?.(ITEM_SELECTOR);
			const focusedItem = item && menuOf(item) === menu ? item : null;
			const items = this.items(menu);
			const index = focusedItem ? items.indexOf(focusedItem) : -1;
			switch (event.key) {
				case "ArrowDown":
					event.preventDefault();
					this.focusItem(menu, index < 0 ? items[0] : items[Math.min(index + 1, items.length - 1)]);
					return;
				case "ArrowUp":
					event.preventDefault();
					this.focusItem(menu, index < 0 ? items[items.length - 1] : items[Math.max(index - 1, 0)]);
					return;
				case "Home":
				case "PageUp":
					event.preventDefault();
					this.focusItem(menu, items[0]);
					return;
				case "End":
				case "PageDown":
					event.preventDefault();
					this.focusItem(menu, items[items.length - 1]);
					return;
				case "ArrowRight":
					if (focusedItem?.getAttribute("aria-haspopup") === "menu") {
						event.preventDefault();
						this.openSub(focusedItem, true);
					}
					return;
				case "ArrowLeft":
					if (openSubs.has(menu)) {
						event.preventDefault();
						const subTrigger = openSubs.get(menu).trigger;
						this.closeSub(menu);
						subTrigger.focus({ preventScroll: true });
					}
					return;
				case "Tab":
					event.preventDefault();
					return;
				case "Enter":
				case " ":
					if (!focusedItem) return;
					if (event.key === " " && this.typeaheadFor(menu).getBuffer()) break;
					if (focusedItem.getAttribute("aria-haspopup") === "menu") {
						event.preventDefault();
						this.openSub(focusedItem, true);
						return;
					}
					if (event.key === "Enter" && focusedItem.tagName === "A") return;
					event.preventDefault();
					focusedItem.click();
					return;
			}
			if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
				if (event.key === " " && !this.typeaheadFor(menu).getBuffer()) return;
				event.preventDefault();
				const match = this.typeaheadFor(menu).search(event.key, items, { activeIndex: index });
				if (match >= 0) this.focusItem(menu, items[match]);
			}
		},
		typeaheadFor(menu) {
			if (!typeaheads.has(menu)) typeaheads.set(menu, createTypeahead({ getText: (item) => itemText(item) }));
			return typeaheads.get(menu);
		},
		onMenuClick(event, menu) {
			const item = event.target.closest?.(ITEM_SELECTOR);
			if (!item || menuOf(item) !== menu) return;
			if (isDisabled(item)) {
				event.preventDefault();
				return;
			}
			if (item.getAttribute("aria-haspopup") === "menu") {
				this.openSub(item, event.detail === 0);
				return;
			}
			const role = item.getAttribute("role");
			if (role === "menuitemcheckbox") {
				const checked = item.getAttribute("aria-checked") !== "true";
				this.setChecked(item, checked);
				this.dispatch("checked-change", {
					itemId: item.id || null,
					value: item.dataset.value ?? null,
					checked
				});
			} else if (role === "menuitemradio") {
				const group = item.closest("[data-context-menu-radio-group]");
				if (item.getAttribute("aria-checked") !== "true") {
					group?.querySelectorAll("[role=\"menuitemradio\"]").forEach((radio) => {
						if (radio.closest("[data-context-menu-radio-group]") === group) this.setChecked(radio, radio === item);
					});
					if (group) group.dataset.value = item.dataset.value ?? "";
					this.dispatch("value-change", {
						group: group?.dataset.name || group?.id || null,
						value: item.dataset.value ?? null
					});
				}
			}
			if (!this.dispatch("select", {
				itemId: item.id || null,
				value: item.dataset.value ?? itemText(item)
			}, true).defaultPrevented) this.close(true);
		},
		setChecked(item, checked) {
			item.setAttribute("aria-checked", String(checked));
			item.dataset.state = checked ? "checked" : "unchecked";
		},
		menus() {
			if (!content) return [];
			const subs = root.id ? Array.from(document.querySelectorAll(`[data-context-menu-sub-content][data-owner="${CSS.escape(root.id)}"]`)) : [];
			return [content, ...subs];
		},
		items(menu) {
			return Array.from(menu.querySelectorAll(ITEM_SELECTOR)).filter((item) => menuOf(item) === menu && !isDisabled(item));
		},
		focusItem(menu, item) {
			if (!item) return;
			item.focus({ preventScroll: false });
			if (item.getAttribute("aria-haspopup") !== "menu") this.closeSubsOf(menu);
		},
		pointReference(point) {
			return { getBoundingClientRect: () => ({
				x: point.x,
				y: point.y,
				width: 0,
				height: 0,
				top: point.y,
				left: point.x,
				right: point.x,
				bottom: point.y
			}) };
		},
		async positionMenu(menu, reference, placement, mainAxis) {
			const result = await computePosition(reference, menu, {
				placement,
				strategy: "fixed",
				middleware: [
					offset({ mainAxis }),
					flip({ fallbackPlacements: ["left-start"] }),
					shift(),
					size({ apply: ({ availableHeight }) => {
						menu.style.setProperty("--rz-context-menu-content-available-height", `${Math.max(0, availableHeight)}px`);
					} })
				]
			});
			if (destroyed) return;
			const [side, align = "center"] = result.placement.split("-");
			menu.dataset.side = side;
			menu.dataset.align = align;
			menu.style.left = `${result.x}px`;
			menu.style.top = `${result.y}px`;
			menu.style.setProperty("--rz-context-menu-content-transform-origin", `${side === "right" ? "left" : "right"} top`);
		},
		dispatch(name, detail, cancelable = false) {
			const event = new CustomEvent(`rz:context-menu:${name}`, {
				bubbles: true,
				cancelable,
				detail: {
					id: root.id || null,
					...detail
				}
			});
			root.dispatchEvent(event);
			return event;
		}
	};
}
export { rzContextMenu, rzDropdownMenu, rzDropdownSubmenu, rzMenubar, rzNavigationMenu };

//# sourceMappingURL=menu-runtime-87v01H53.js.map