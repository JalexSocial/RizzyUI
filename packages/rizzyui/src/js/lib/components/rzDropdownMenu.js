import { linkToTrigger } from '../../runtime/a11y/triggerReference.js';

// packages/rizzyui/src/js/lib/components/rzDropdownMenu.js
import { computePosition, offset, flip, shift } from '@floating-ui/dom';
import { registerDismissableLayer } from '../../runtime/a11y/dismissableLayer.js';
import { createRovingFocusGroup } from '../../runtime/a11y/rovingFocusGroup.js';

/**
 * Applies the checked state of a checkbox or radio item before the menu closes, and reports the
 * change from the menu's root element, which stays in place in the page while the content is
 * teleported. A radio item that is already checked changes nothing.
 * @param {HTMLElement} item The chosen item.
 * @param {HTMLElement | null | undefined} source The element the change events are dispatched from.
 */
function applyItemChoice(item, source) {
    const role = item.getAttribute('role');
    const dispatch = (name, detail) => source?.dispatchEvent(new CustomEvent(`rz:dropdown-menu:${name}`, { bubbles: true, composed: true, detail }));
    const setChecked = (element, checked) => {
        element.setAttribute('aria-checked', String(checked));
        element.dataset.state = checked ? 'checked' : 'unchecked';
    };

    if (role === 'menuitemcheckbox') {
        const checked = item.getAttribute('aria-checked') !== 'true';
        setChecked(item, checked);
        dispatch('checked-change', { itemId: item.id || null, value: item.dataset.value ?? null, checked });
    } else if (role === 'menuitemradio') {
        if (item.getAttribute('aria-checked') === 'true') return;
        const group = item.closest('[data-dropdown-menu-radio-group]');
        group?.querySelectorAll('[role="menuitemradio"]').forEach((radio) => {
            if (radio.closest('[data-dropdown-menu-radio-group]') === group) setChecked(radio, radio === item);
        });
        if (group) group.dataset.value = item.dataset.value ?? '';
        dispatch('value-change', {
            group: group?.dataset.name || group?.id || null,
            value: item.dataset.value ?? null,
            text: (item.dataset.textValue || item.textContent || '').replace(/\s+/g, ' ').trim(),
        });
    }
}

export default function rzDropdownMenu() {
    /**
     * Manages the state and behavior of the root dropdown menu.
     */
    return ({
        // --- STATE ---
        open: false,
        isModal: true,
        ariaExpanded: 'false',
        trapActive: false,
        focusedIndex: null,
        menuItems: [],
        parentEl: null,
        triggerEl: null,
        contentEl: null, // Will be populated when menu opens
        anchor: 'bottom',
        pixelOffset: 3,
        isSubmenuActive: false,
        selfId: null,
        _unregisterLayer: null,
        _rovingFocus: null,

        // --- INIT ---
        init() {
            if (!this.$el.id) this.$el.id = crypto.randomUUID();
            this.selfId = this.$el.id;
            this.parentEl = this.$el;
            this.triggerEl = this.$refs.trigger;
            this.anchor = this.$el.dataset.anchor || 'bottom';
            this.pixelOffset = parseInt(this.$el.dataset.offset) || 6;
            this.isModal = (this.$el.dataset.modal !== 'false');

            this.$watch('open', (value) => {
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
                    this.ariaExpanded = 'true';
                    this.triggerEl.dataset.state = 'open';
                    // Inside a modal dialog the menu (teleported to <body>) is outside the dialog's focus
                    // trap, which would pull keyboard focus straight back to the trigger. A nested trap
                    // while open pauses the dialog's trap and resumes it on close.
                    this.trapActive = this.isModal || !!this.$el.closest?.('[aria-modal="true"]');
                } else {
                    this.focusedIndex = null;
                    this.closeAllSubmenus();
                    this.ariaExpanded = 'false';
                    delete this.triggerEl.dataset.state;
                    this.trapActive = false;
                    this.destroyRovingFocus();
                    this.unregisterDismissableLayer();
                    this.contentEl = null;
                }
            });
        },

        // --- METHODS ---
        updatePosition() {
            if (!this.triggerEl || !this.contentEl) return;
            const contentEl = this.contentEl;
            contentEl.style.setProperty('--rizzy-dropdown-trigger-width', `${this.triggerEl.offsetWidth}px`);
            computePosition(this.triggerEl, contentEl, {
                placement: this.anchor,
                middleware: [offset(this.pixelOffset), flip(), shift({ padding: 8 })],
            }).then(({ x, y }) => {
                // The menu may have closed (contentEl cleared) or been replaced while this resolved.
                if (this.contentEl !== contentEl) return;
                Object.assign(contentEl.style, { left: `${x}px`, top: `${y}px` });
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
            if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)) {
                event.preventDefault();
                this.open = true;
                this.$nextTick(() => {
                    if (event.key === 'ArrowUp') this.focusLastItem();
                    else this.focusFirstItem();
                });
            }
        },



        getEnabledMenuItems() {
            if (!this.contentEl) return [];
            return Array.from(this.contentEl.querySelectorAll('[role^="menuitem"]:not([disabled],[aria-disabled="true"])'));
        },

        destroy() {
            // Alpine calls destroy() when the menu is removed (for example by an htmx swap) while
            // it may still be open; release the dismissable layer and roving focus listeners.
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
                orientation: 'vertical',
                loop: true,
                disabledItemPolicy: 'skip',
                getItems: () => this.getEnabledMenuItems(),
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
            this.focusedIndex = (this.focusedIndex === null || this.focusedIndex >= this.menuItems.length - 1) ? 0 : this.focusedIndex + 1;
            this.focusCurrentItem();
        },

        /**
         * Executes the `focusPreviousItem` operation.
         * @returns {any} Returns the result of `focusPreviousItem` when applicable.
         */
        focusPreviousItem() {
            if (!this.menuItems.length) return;
            this.focusedIndex = (this.focusedIndex === null || this.focusedIndex <= 0) ? this.menuItems.length - 1 : this.focusedIndex - 1;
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

        // Opening from the keyboard moves focus into the menu before the open watcher has resolved
        // the content element, so look the items up here when needed (Enter left focus on the trigger).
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
            if (this.focusedIndex !== null && this.menuItems[this.focusedIndex]) {
                this.$nextTick(() => this.menuItems[this.focusedIndex].focus());
            }
        },

        /**
         * Executes the `focusSelectedItem` operation.
         * @param {any} item Input value for this method.
         * @returns {any} Returns the result of `focusSelectedItem` when applicable.
         */
        focusSelectedItem(item) {
            if (!item || item.getAttribute('aria-disabled') === 'true' || item.hasAttribute('disabled')) return;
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
            if (item.getAttribute('aria-disabled') === 'true' || item.hasAttribute('disabled')) return;
            if (item.getAttribute('aria-haspopup') === 'menu') {
                window.Alpine.$data(item.closest('[x-data^="rzDropdownSubmenu"]'))?.toggleSubmenu();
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
            
            if (item.getAttribute('aria-haspopup') !== 'menu') {
                this.closeAllSubmenus();
            }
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
            // Teleported submenu roots are not under this.parentEl; query globally by parent id.
            const roots = document.querySelectorAll(
                `[x-data^="rzDropdownSubmenu"][data-parent-id="${this.selfId}"]`
            );

            roots.forEach(el => window.Alpine.$data(el)?.closeSubmenu?.());
            this.isSubmenuActive = false;
        }

    });
}

/**
 * Manages the state and behavior of a nested submenu.
 */
export function rzDropdownSubmenu() {
    return ({
        // --- STATE ---
        open: false,
        ariaExpanded: 'false',
        parentDropdown: null,
        triggerEl: null,
        contentEl: null, // Will be populated when submenu opens
        menuItems: [],
        focusedIndex: null,
        anchor: 'right-start',
        pixelOffset: 0,
        selfId: null,
        _unregisterLayer: null,
        _rovingFocus: null,
        siblingContainer: null,
        closeTimeout: null,
        closeDelay: 150,

        // --- INIT ---
        init() {
            if (!this.$el.id) this.$el.id = crypto.randomUUID();
            this.selfId = this.$el.id;
            
            const parentId = this.$el.dataset.parentId;
            if (parentId) {
                const parentEl = document.getElementById(parentId);
                if (parentEl) {
                    this.parentDropdown = window.Alpine.$data(parentEl);
                }
            }
            if (!this.parentDropdown) {
                console.error("RzDropdownSubmenu could not find its parent RzDropdownMenu controller.");
                return;
            }

            this.triggerEl = this.$refs.subTrigger;
            this.siblingContainer = this.$el.parentElement;
            this.anchor = this.$el.dataset.subAnchor || this.anchor;
            this.pixelOffset = parseInt(this.$el.dataset.subOffset) || this.pixelOffset;

            this.$watch('open', (value) => {
                if (value) {
                    this._lastNavAt = 0;
                    this.parentDropdown.isSubmenuActive = true;
                    this.$nextTick(() => {
                        this.contentEl = document.getElementById(`${this.selfId}-subcontent`);
                        if (!this.contentEl) return;

                        this.updatePosition(this.contentEl);
                        this.menuItems = Array.from(this.contentEl.querySelectorAll('[role^="menuitem"]:not([disabled], [aria-disabled="true"])'));
                        // CAC-014: the open submenu is the top dismissable layer, so Escape and outside
                        // clicks close it alone (and honor a vetoed rz:dismiss) before the parent menu.
                        this.registerDismissableLayer();
                    });
                    this.ariaExpanded = 'true';
                    this.triggerEl.dataset.state = 'open';
                } else {
                    this.focusedIndex = null;
                    this.ariaExpanded = 'false';
                    delete this.triggerEl.dataset.state;
                    this.$nextTick(() => {
                        const roots = document.querySelectorAll(
                            `[x-data^="rzDropdownSubmenu"][data-parent-id="${this.parentDropdown.selfId}"]`
                        );

                        const anyOpen = Array.from(roots).some(el => window.Alpine.$data(el)?.open);
                        if (!anyOpen) this.parentDropdown.isSubmenuActive = false;
                    });

                    this.destroyRovingFocus();
                    this.unregisterDismissableLayer();
                    this.contentEl = null;
                }
            });
        },
        
        // --- METHODS ---
        updatePosition(contentEl) {
            if (!this.triggerEl || !contentEl) return;
            computePosition(this.triggerEl, contentEl, {
                placement: this.anchor,
                middleware: [offset(this.pixelOffset), flip(), shift({ padding: 8 })],
            }).then(({ x, y }) => {
                Object.assign(contentEl.style, { left: `${x}px`, top: `${y}px` });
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
            const childSubmenus = this.contentEl?.querySelectorAll('[x-data^="rzDropdownSubmenu"]');
            if (childSubmenus) {
                const isAnyChildOpen = Array.from(childSubmenus).some(el => window.Alpine.$data(el)?.open);
                if (isAnyChildOpen) {
                    return;
                }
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
            if (focusFirst) {
                this.$nextTick(() => requestAnimationFrame(() => this.focusFirstItem()));
            }
        },
        
        /**
         * Executes the `closeSubmenu` operation.
         * @returns {any} Returns the result of `closeSubmenu` when applicable.
         */
        closeSubmenu() {
            const childSubmenus = this.contentEl?.querySelectorAll('[x-data^="rzDropdownSubmenu"]');
            childSubmenus?.forEach(el => {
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
            const siblings = Array.from(this.siblingContainer.children).filter(
                el => el.hasAttribute('x-data') && el.getAttribute('x-data').startsWith('rzDropdownSubmenu') && el.id !== this.selfId
            );
            siblings.forEach(el => {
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
            if (['ArrowRight', 'Enter', ' '].includes(e.key)) {
                e.preventDefault();
                this.openSubmenuAndFocusFirst();
            }
        },



        getEnabledMenuItems() {
            if (!this.contentEl) return [];
            return Array.from(this.contentEl.querySelectorAll('[role^="menuitem"]:not([disabled],[aria-disabled="true"])'));
        },

        destroy() {
            // Alpine calls destroy() when the menu is removed (for example by an htmx swap) while
            // it may still be open; release the dismissable layer and roving focus listeners.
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
                orientation: 'vertical',
                loop: true,
                disabledItemPolicy: 'skip',
                getItems: () => this.getEnabledMenuItems(),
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
            this.focusedIndex = (this.focusedIndex === null || this.focusedIndex >= this.menuItems.length - 1) ? 0 : this.focusedIndex + 1;
            this.focusCurrentItem();
        },

        /**
         * Executes the `focusPreviousItem` operation.
         * @returns {any} Returns the result of `focusPreviousItem` when applicable.
         */
        focusPreviousItem() {
            if (!this.menuItems.length) return;
            this.focusedIndex = (this.focusedIndex === null || this.focusedIndex <= 0) ? this.menuItems.length - 1 : this.focusedIndex - 1;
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
            if (this.focusedIndex !== null && this.menuItems[this.focusedIndex]) {
                this.menuItems[this.focusedIndex].focus();
            }
        },

        /**
         * Executes the `handleItemClick` operation.
         * @param {any} event Input value for this method.
         * @returns {any} Returns the result of `handleItemClick` when applicable.
         */
        handleItemClick(event) {
            const item = event.currentTarget;
            if (item.getAttribute('aria-disabled') === 'true' || item.hasAttribute('disabled')) return;

            if (item.getAttribute('aria-haspopup') === 'menu') {
                window.Alpine.$data(item.closest('[x-data^="rzDropdownSubmenu"]'))?.toggleSubmenu();
                return;
            }

            applyItemChoice(item, this.parentDropdown?.parentEl);
            clearTimeout(this.closeTimeout);
            this.closeSubmenu();              // close self + descendants immediately
            this.parentDropdown.open = false; // closes root (and triggers root closeAllSubmenus too)
            this.$nextTick(() => this.parentDropdown.triggerEl?.focus());
        },

        /**
         * Executes the `handleItemMouseEnter` operation.
         * @param {any} event Input value for this method.
         * @returns {any} Returns the result of `handleItemMouseEnter` when applicable.
         */
        handleItemMouseEnter(event) {
            const item = event.currentTarget;
            if (item.getAttribute('aria-disabled') === 'true' || item.hasAttribute('disabled')) return;

            const index = this.menuItems.indexOf(item);
            if (index !== -1) {
                this.focusedIndex = index;
                item.focus();
            }

            if (item.getAttribute('aria-haspopup') === 'menu') {
                window.Alpine.$data(item.closest('[x-data^="rzDropdownSubmenu"]'))?.openSubmenu();
            } else {
                this.closeSiblingSubmenus();
            }
        },

        /**
         * Executes the `handleSubmenuEscape` operation.
         * @returns {any} Returns the result of `handleSubmenuEscape` when applicable.
         */
        handleSubmenuEscape() {
            // The registered dismissable layer decides Escape (CAC-014); this only covers a submenu
            // that opened without one.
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
    });
}