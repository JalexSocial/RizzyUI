import { computePosition, offset, flip, shift } from '@floating-ui/dom';
import { registerDismissableLayer } from '../../runtime/a11y/dismissableLayer.js';
import { focusInsideNestedTrap } from '../../runtime/a11y/nestedTrapFocus.js';

export default function rzMenubar() {
    // The menubar's own element: menu content is teleported to <body>, so change events are also
    // dispatched here, where listeners around the menubar can hear them (SF-067).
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
            group: item.dataset.radioGroup ?? null,
        };
        item.dispatchEvent(new CustomEvent('rz:menubar:checked-change', { bubbles: true, detail }));
        if (menubarElement && menubarElement.isConnected && !menubarElement.contains(item)) {
            menubarElement.dispatchEvent(new CustomEvent('rz:menubar:checked-change', { bubbles: true, detail }));
        }
    };

    return {
        currentMenuValue: '',
        currentTrigger: null,
        openPath: [],
        closeTimer: null,
        closeDelayMs: 220,
        // The menu portal's focus trap (RzMenubar.razor), active while a menu is open inside a modal
        // dialog: the menus are teleported to <body>, outside the dialog's trap.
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
            const escape = (v) => (typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(v) : String(v).replace(/["\\]/g, '\\$&'));
            const selector = `[data-menu-content="${escape(value)}"]`;
            return root?.querySelector?.(selector)
                ?? (root?.id ? document.querySelector(`${selector}[data-menubar="${escape(root.id)}"]`) : null);
        },

        init() {
            menubarElement = this.$el;
            this.onDocumentPointerDown = this.handleDocumentPointerDown.bind(this);
            this.onWindowBlur = this.handleWindowBlur.bind(this);
            this.onDocumentFocusIn = this.handleDocumentFocusIn.bind(this);

            document.addEventListener('pointerdown', this.onDocumentPointerDown, true);
            document.addEventListener('focusin', this.onDocumentFocusIn, true);
            window.addEventListener('blur', this.onWindowBlur);

            this.$watch('currentMenuValue', (value) => {
                this.menuTrapActive = !!value && this.inModal();
                this.syncLayer(!!value);
                this.$nextTick(() => this.syncSubmenus());
            });
        },

        /** Whether the menubar is inside a modal dialog (an `aria-modal="true"` ancestor). */
        inModal() {
            return !!menubarElement?.closest?.('[aria-modal="true"]');
        },

        /** The element in <body> that holds this menubar's teleported menus. */
        portalElement() {
            const content = this.currentMenuValue ? this.menuContentFor(this.currentMenuValue) : null;
            return content?.closest?.('[data-slot="menubar-portal"]') ?? content;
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
                    id: menubarElement?.id || undefined,
                    root,
                    onDismiss: ({ reason, originalEvent }) => {
                        if (reason === 'escape') {
                            this.dismissOneLevel();
                            return;
                        }
                        // A pointer on the menubar itself is handled by its triggers (toggle or switch).
                        if (originalEvent?.target instanceof Node && menubarElement?.contains(originalEvent.target)) return;
                        this.closeMenus();
                    },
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
            document.removeEventListener('pointerdown', this.onDocumentPointerDown, true);
            document.removeEventListener('focusin', this.onDocumentFocusIn, true);
            window.removeEventListener('blur', this.onWindowBlur);
        },

        isMenuOpen() {
            const value = this.$el.dataset.menuContent;
            return this.currentMenuValue !== '' && value === this.currentMenuValue;
        },

        isSubmenuOpen() {
            const ownerId = this.$el.dataset.submenuOwner;
            return !!ownerId && this.openPath.includes(ownerId);
        },

        setTriggerState(trigger, isOpen) {
            if (!trigger) return;
            trigger.dataset.state = isOpen ? 'open' : 'closed';
            trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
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

            if (this.currentTrigger && this.currentTrigger !== trigger) {
                this.setTriggerState(this.currentTrigger, false);
            }

            this.currentMenuValue = value;
            this.currentTrigger = trigger;
            this.setTriggerState(trigger, true);
            this.setOpenPath([]);

            this.$nextTick(() => {
                const menuContent = this.menuContentFor(value);
                if (!menuContent || !trigger) return;

                computePosition(trigger, menuContent, {
                    placement: 'bottom-start',
                    middleware: [offset(4), flip(), shift({ padding: 8 })],
                }).then(({ x, y }) => {
                    Object.assign(menuContent.style, { left: `${x}px`, top: `${y}px` });
                });
            });
        },

        focusFirstMenuItem(value) {
            const menuContent = this.menuContentFor(value);
            const firstItem = menuContent?.querySelector('[role^="menuitem"]:not([disabled]):not([aria-disabled="true"])');
            firstItem?.focus();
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
                isOpen: () => this.currentMenuValue === value,
            });
        },

        /** The enabled items of one menu, without the items of its submenus. */
        menuItemsOf(menu) {
            if (!menu) return [];
            return Array.from(menu.querySelectorAll('[role^="menuitem"]'))
                .filter((item) => item.closest('[role="menu"]') === menu
                    && !item.hasAttribute('disabled') && item.getAttribute('aria-disabled') !== 'true');
        },

        /** Opens the menubar menu before or after the open one and focuses its first item. */
        moveToAdjacentMenu(direction) {
            const triggers = Array.from(menubarElement?.querySelectorAll('[data-slot="menubar-trigger"]') ?? []);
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
            this.currentMenuValue = '';
            this.setTriggerState(this.currentTrigger, false);
            this.currentTrigger = null;
            this.setOpenPath([]);
        },

        getMenuValueFromTrigger(trigger) {
            return trigger?.dataset?.menuValue ?? trigger?.closest('[data-menu-value]')?.dataset?.menuValue ?? '';
        },

        handleTriggerPointerDown(event) {
            if (event.button !== 0 || event.ctrlKey) return;
            const trigger = event.currentTarget;
            const value = this.getMenuValueFromTrigger(trigger);
            if (this.currentMenuValue === value) {
                this.closeMenus();
            } else {
                this.openMenu(value, trigger);
            }
            event.preventDefault();
        },

        handleTriggerPointerEnter(event) {
            if (!this.currentMenuValue) return;
            const trigger = event.currentTarget;
            const value = this.getMenuValueFromTrigger(trigger);
            if (value && value !== this.currentMenuValue) {
                this.openMenu(value, trigger);
            }
        },

        handleTriggerKeydown(event) {
            const trigger = event.currentTarget;
            const value = this.getMenuValueFromTrigger(trigger);
            if (['Enter', ' ', 'ArrowDown'].includes(event.key)) {
                this.openMenu(value, trigger);
                event.preventDefault();
                // APG menubar: opening a menu from the keyboard moves focus to its first item.
                this.$nextTick(() => requestAnimationFrame(() => this.enterMenu(value)));
                return;
            }

            if (['ArrowRight', 'ArrowLeft'].includes(event.key)) {
                // $root, not $el: in an event handler $el is the trigger itself, so the lookup found
                // no triggers and ArrowLeft/ArrowRight did nothing.
                const triggers = Array.from(this.$root.querySelectorAll('[data-slot="menubar-trigger"]'));
                const currentIndex = triggers.indexOf(trigger);
                if (currentIndex < 0) return;
                const nextIndex = event.key === 'ArrowRight'
                    ? (currentIndex + 1) % triggers.length
                    : (currentIndex - 1 + triggers.length) % triggers.length;
                const nextTrigger = triggers[nextIndex];
                if (!nextTrigger) return;
                nextTrigger.focus();
                if (this.currentMenuValue) {
                    this.openMenu(this.getMenuValueFromTrigger(nextTrigger), nextTrigger);
                }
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
                case 'ArrowDown':
                    items[index < 0 || index >= items.length - 1 ? 0 : index + 1]?.focus();
                    break;
                case 'ArrowUp':
                    items[index <= 0 ? items.length - 1 : index - 1]?.focus();
                    break;
                case 'Home':
                    items[0]?.focus();
                    break;
                case 'End':
                    items[items.length - 1]?.focus();
                    break;
                case 'ArrowRight':
                    this.moveToAdjacentMenu(1);
                    break;
                case 'ArrowLeft':
                    this.moveToAdjacentMenu(-1);
                    break;
                case 'Tab':
                    if (this.menuTrapActive) {
                        // Inside a dialog: back to the trigger; the dialog's trap handles Tab from there.
                        this.closeAndFocusTrigger();
                        break;
                    }
                    // Focus the trigger without preventing the default, so Tab moves on from the menubar
                    // instead of from the menu at the end of <body>.
                    this.currentTrigger?.focus();
                    this.closeMenus();
                    return;
                default:
                    return;
            }
            event.preventDefault();
        },

        handleItemMouseEnter(event) {
            const item = event.currentTarget;
            if (!item || item.hasAttribute('disabled') || item.getAttribute('aria-disabled') === 'true') return;
            item.dataset.highlighted = '';
            item.focus();

            const itemPath = this.buildPathToSubTrigger(item);
            this.setOpenPath(itemPath);
        },

        handleItemMouseLeave(event) {
            const item = event.currentTarget;
            if (!item) return;
            delete item.dataset.highlighted;
            if (document.activeElement === item) {
                item.blur();
            }
        },

        handleItemClick(event) {
            const item = event.currentTarget;
            if (item.hasAttribute('disabled') || item.getAttribute('aria-disabled') === 'true') return;
            if (item.getAttribute('aria-haspopup') === 'menu') return;
            this.closeAndFocusTrigger();
        },

        toggleCheckboxItem(event) {
            const item = event.currentTarget;
            const checked = item.getAttribute('data-state') === 'checked';
            item.setAttribute('data-state', checked ? 'unchecked' : 'checked');
            item.setAttribute('aria-checked', checked ? 'false' : 'true');
            dispatchCheckedChange(item, 'checkbox', !checked);
        },

        selectRadioItem(event) {
            const item = event.currentTarget;
            const group = item.getAttribute('data-radio-group');
            if (!group) return;
            const wasChecked = item.getAttribute('aria-checked') === 'true';
            const groupEl = this.$el.closest(`[role="group"][data-radio-group="${group}"]`);
            const allItems = groupEl?.querySelectorAll(`[role="menuitemradio"][data-radio-group="${group}"]`) ?? [];

            allItems.forEach((candidate) => {
                candidate.setAttribute('data-state', 'unchecked');
                candidate.setAttribute('aria-checked', 'false');
            });
            item.setAttribute('data-state', 'checked');
            item.setAttribute('aria-checked', 'true');
            if (!wasChecked) dispatchCheckedChange(item, 'radio', true);
        },

        buildPathToSubTrigger(element) {
            const path = [];
            let currentSub = element.closest('[data-slot="menubar-sub"]');

            while (currentSub) {
                const subTrigger = currentSub.querySelector(':scope > [data-slot="menubar-sub-trigger"]');
                if (!subTrigger?.id) break;
                path.unshift(subTrigger.id);
                currentSub = currentSub.parentElement?.closest('[data-slot="menubar-sub"]') ?? null;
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
                const subRoot = event.currentTarget.closest('[data-slot="menubar-sub"]');
                const firstItem = subRoot?.querySelector('[data-slot="menubar-sub-content"] [role^="menuitem"]');
                firstItem?.focus();
            });
        },

        focusNextItem(event) {
            const items = Array.from(event.currentTarget.querySelectorAll('[role^="menuitem"]'));
            if (!items.length) return;
            const currentIndex = items.indexOf(document.activeElement);
            const nextIndex = currentIndex < 0 || currentIndex >= items.length - 1 ? 0 : currentIndex + 1;
            items[nextIndex]?.focus();
        },

        focusPreviousItem(event) {
            const items = Array.from(event.currentTarget.querySelectorAll('[role^="menuitem"]'));
            if (!items.length) return;
            const currentIndex = items.indexOf(document.activeElement);
            const nextIndex = currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
            items[nextIndex]?.focus();
        },

        handleSubContentLeftKey(event) {
            const subRoot = event.currentTarget.closest('[data-slot="menubar-sub"]');
            const trigger = subRoot?.querySelector(':scope > [data-slot="menubar-sub-trigger"]');
            if (!trigger) return;

            const path = this.buildPathToSubTrigger(trigger);
            this.setOpenPath(path.slice(0, -1));
            trigger.focus();
        },

        syncSubmenus() {
            const openMenuContent = this.currentMenuValue
                ? this.menuContentFor(this.currentMenuValue)
                : null;

            // Find all submenus within the currently open menu
            const subRoots = openMenuContent?.querySelectorAll('[data-slot="menubar-sub"]') ?? [];

            subRoots.forEach((subRoot) => {
                // We manually find the trigger and content here, so we don't need to pass $el
                const trigger = subRoot.querySelector(':scope > [data-slot="menubar-sub-trigger"]');
                const content = subRoot.querySelector(':scope > [data-slot="menubar-sub-content"]');
                const triggerId = trigger?.id;

                // Calculate open state based on the trigger ID and the current path
                const isOpen = !!triggerId && this.openPath.includes(triggerId);

                this.setTriggerState(trigger, isOpen);

                if (content) {
                    // DIRECTLY toggle visibility. 
                    // This bypasses the need for x-show and works perfectly with CSP.
                    content.hidden = !isOpen;
                    content.style.display = isOpen ? '' : 'none';
                    content.dataset.state = isOpen ? 'open' : 'closed';

                    // Only compute position if open
                    if (isOpen && trigger) {
                        computePosition(trigger, content, {
                            placement: 'right-start',
                            middleware: [offset(4), flip(), shift({ padding: 8 })],
                        }).then(({ x, y }) => {
                            Object.assign(content.style, { left: `${x}px`, top: `${y}px` });
                        });
                    }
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

            const openMenuContent = this.currentMenuValue
                ? this.menuContentFor(this.currentMenuValue)
                : null;
            if (target instanceof Node && openMenuContent?.contains(target)) return;

            this.closeMenus();
        },

        handleDocumentFocusIn(event) {
            const target = event.target;
            if (!(target instanceof Node)) return;
            if (this.$el.contains(target)) return;

            const openMenuContent = this.currentMenuValue
                ? this.menuContentFor(this.currentMenuValue)
                : null;
            if (openMenuContent?.contains(target)) return;

            this.closeMenus();
        },

        handleWindowBlur() {
            this.closeMenus();
        }
    };
}
