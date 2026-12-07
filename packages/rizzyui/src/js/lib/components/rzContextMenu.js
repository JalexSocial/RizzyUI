import { computePosition, flip, offset, shift, size } from '@floating-ui/dom';
import { registerDismissableLayer } from '../../runtime/a11y/dismissableLayer.js';
import { createTypeahead } from '../../runtime/a11y/typeahead.js';
import { acquireScrollLock, releaseScrollLock } from '../../runtime/documentScrollLock.js';

const ITEM_SELECTOR = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]';
const LONG_PRESS_MS = 700;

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
// An item's text for typeahead and the default value: its TextValue, or its text without the shortcut hint.
function itemText(item) {
    if (item.dataset.textValue) return item.dataset.textValue;
    const text = Array.from(item.childNodes)
        .filter((node) => !(node.nodeType === 1 && node.getAttribute('data-slot') === 'context-menu-shortcut'))
        .map((node) => node.textContent)
        .join('');
    return text.replace(/\s+/g, ' ').trim();
}

export default function rzContextMenu() {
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
    const openSubs = new Map();
    const typeaheads = new WeakMap();

    const listen = (target, type, handler, options) => {
        target.addEventListener(type, handler, options);
        listeners.push(() => target.removeEventListener(type, handler, options));
    };

    const isDisabled = (item) => item.getAttribute('aria-disabled') === 'true' || item.hasAttribute('data-disabled');
    const menuOf = (el) => el?.closest?.('[role="menu"]') ?? null;

    return {
        /** Whether the menu is open (read-only; a right-click on the trigger opens it, `hide()` closes it). */
        open: false,

        init() {
            root = this.$el;
            trigger = Array.from(root.querySelectorAll('[data-context-menu-trigger]'))
                .find((el) => el.closest('[x-data="rzContextMenu"]') === root) ?? null;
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

            listen(trigger, 'contextmenu', (event) => this.onContextMenu(event));
            listen(trigger, 'pointerdown', (event) => this.onTriggerPointerDown(event));
            ['pointermove', 'pointerup', 'pointercancel'].forEach((type) =>
                listen(trigger, type, (event) => { if (event.pointerType !== 'mouse') this.cancelLongPress(); }));

            this.menus().forEach((menu) => this.bindMenu(menu));
        },

        bindMenu(menu) {
            listen(menu, 'keydown', (event) => this.onMenuKeyDown(event, menu));
            listen(menu, 'click', (event) => this.onMenuClick(event, menu));
            listen(menu, 'pointermove', (event) => this.onMenuPointerMove(event, menu));
            listen(menu, 'pointerout', (event) => this.onMenuPointerOut(event, menu));
            listen(menu, 'contextmenu', (event) => event.preventDefault());
            listen(menu, 'animationend', () => this.afterAnimation(menu));
        },

        onContextMenu(event) {
            if (trigger.hasAttribute('data-disabled')) return;
            event.preventDefault();
            this.cancelLongPress();
            // The ContextMenu key and Shift+F10 fire contextmenu without pointer coordinates.
            const fromKeyboard = event.button !== 2 && event.clientX === 0 && event.clientY === 0;
            const rect = trigger.getBoundingClientRect();
            const point = fromKeyboard
                ? { x: rect.left, y: rect.top }
                : { x: event.clientX, y: event.clientY };
            this.openAt(point);
        },

        onTriggerPointerDown(event) {
            if (event.pointerType === 'mouse' || trigger.hasAttribute('data-disabled')) return;
            this.cancelLongPress();
            const point = { x: event.clientX, y: event.clientY };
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
            if (this.open) {
                this.closeSubsOf(content);
            } else {
                const active = document.activeElement;
                restoreFocusTo = active && active !== document.body ? active : null;
                this.open = true;
                this.setState(content, 'open');
                trigger.dataset.state = 'open';
                content.hidden = false;
                acquireScrollLock(scrollOwner);
                unregisterLayer = registerDismissableLayer({
                    id: root.id || undefined,
                    root: content,
                    onDismiss: ({ originalEvent }) => this.close(originalEvent?.type === 'keydown'),
                });
                this.dispatch('open-change', { open: true });
            }
            void this.positionMenu(content, this.pointReference(point), 'right-start', 2);
            content.focus({ preventScroll: true });
        },

        close(restoreFocus) {
            if (!this.open || !content) return;
            this.closeSubsOf(content);
            grace = null;
            this.open = false;
            this.setState(content, 'closed');
            trigger.dataset.state = 'closed';
            unregisterLayer?.();
            unregisterLayer = null;
            releaseScrollLock(scrollOwner);
            if (!this.hasAnimation(content)) this.afterAnimation(content);
            if (restoreFocus && restoreFocusTo?.isConnected) restoreFocusTo.focus({ preventScroll: true });
            restoreFocusTo = null;
            this.dispatch('open-change', { open: false });
        },

        setState(menu, state) {
            menu.dataset.state = state;
        },

        afterAnimation(menu) {
            if (menu.dataset.state !== 'closed') return;
            menu.hidden = true;
        },

        hasAnimation(menu) {
            const style = getComputedStyle(menu);
            return style.animationName !== 'none' && parseFloat(style.animationDuration) > 0;
        },

        // --- Submenus -------------------------------------------------------------------------------

        subContentOf(subTrigger) {
            const id = subTrigger.getAttribute('aria-controls');
            return id ? document.getElementById(id) : null;
        },

        openSub(subTrigger, focusFirst) {
            const sub = this.subContentOf(subTrigger);
            if (!sub || isDisabled(subTrigger)) return;
            const parentMenu = menuOf(subTrigger);
            // Only one submenu per level: close the trigger's open siblings first.
            openSubs.forEach((entry, openSub) => {
                if (openSub !== sub && entry.parent === parentMenu) this.closeSub(openSub);
            });

            if (!openSubs.has(sub)) {
                subTrigger.setAttribute('aria-expanded', 'true');
                subTrigger.dataset.state = 'open';
                this.setState(sub, 'open');
                sub.hidden = false;
                const entry = { trigger: subTrigger, parent: parentMenu, unregister: null };
                openSubs.set(sub, entry);
                entry.unregister = registerDismissableLayer({
                    id: sub.id || undefined,
                    root: sub,
                    onDismiss: ({ originalEvent }) => {
                        // Escape closes the whole menu (Radix); a click in a parent menu closes this level only.
                        if (originalEvent?.type === 'keydown' || !this.menus().some((menu) => menu.contains(originalEvent?.target))) {
                            this.close(originalEvent?.type === 'keydown');
                        } else {
                            this.closeSub(sub);
                        }
                    },
                });
            }

            void this.positionMenu(sub, subTrigger, 'right-start', 0).then(() => {
                if (focusFirst) this.focusItem(sub, this.items(sub)[0]);
            });
        },

        closeSub(sub) {
            const entry = openSubs.get(sub);
            if (!entry) return;
            this.closeSubsOf(sub);
            openSubs.delete(sub);
            entry.unregister?.();
            entry.trigger.setAttribute('aria-expanded', 'false');
            entry.trigger.dataset.state = 'closed';
            this.setState(sub, 'closed');
            if (!this.hasAnimation(sub)) this.afterAnimation(sub);
        },

        closeSubsOf(menu) {
            Array.from(openSubs.entries())
                .filter(([, entry]) => entry.parent === menu)
                .forEach(([sub]) => this.closeSub(sub));
        },

        // --- Pointer --------------------------------------------------------------------------------

        onMenuPointerMove(event, menu) {
            if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
            if (grace && grace.menu === menu) {
                if (Date.now() < grace.until && this.inPolygon({ x: event.clientX, y: event.clientY }, grace.polygon)) return;
                grace = null;
            }
            const item = event.target.closest?.(ITEM_SELECTOR);
            if (!item || menuOf(item) !== menu) return;
            if (isDisabled(item)) {
                if (document.activeElement !== menu) menu.focus({ preventScroll: true });
                return;
            }
            if (document.activeElement !== item) item.focus({ preventScroll: true });
            if (item.getAttribute('aria-haspopup') === 'menu') {
                this.openSub(item, false);
            } else {
                this.closeSubsOf(menu);
            }
        },

        onMenuPointerOut(event, menu) {
            if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
            const item = event.target.closest?.(ITEM_SELECTOR);
            if (!item || menuOf(item) !== menu || item.contains(event.relatedTarget)) return;
            if (item.getAttribute('aria-haspopup') === 'menu') {
                const sub = this.subContentOf(item);
                if (sub && openSubs.has(sub)) {
                    grace = { menu, until: Date.now() + 300, polygon: this.gracePolygon(event, sub) };
                    return;
                }
            }
            if (document.activeElement === item) menu.focus({ preventScroll: true });
        },

        // A triangle from the pointer to the near edge of the submenu: moving through it toward the
        // submenu keeps the submenu open even when the pointer crosses other items on the way.
        gracePolygon(event, sub) {
            const rect = sub.getBoundingClientRect();
            const toRight = (sub.dataset.side || 'right') === 'right';
            const x = event.clientX + (toRight ? -5 : 5);
            const edge = toRight ? rect.left : rect.right;
            const far = toRight ? rect.right : rect.left;
            return [
                { x, y: event.clientY },
                { x: edge, y: rect.top },
                { x: far, y: rect.top },
                { x: far, y: rect.bottom },
                { x: edge, y: rect.bottom },
            ];
        },

        inPolygon(point, polygon) {
            let inside = false;
            for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
                const a = polygon[i];
                const b = polygon[j];
                if ((a.y > point.y) !== (b.y > point.y) && point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x) {
                    inside = !inside;
                }
            }
            return inside;
        },

        // --- Keyboard and selection -----------------------------------------------------------------

        onMenuKeyDown(event, menu) {
            const item = event.target.closest?.(ITEM_SELECTOR);
            const focusedItem = item && menuOf(item) === menu ? item : null;
            const items = this.items(menu);
            const index = focusedItem ? items.indexOf(focusedItem) : -1;

            switch (event.key) {
                case 'ArrowDown':
                    event.preventDefault();
                    this.focusItem(menu, index < 0 ? items[0] : items[Math.min(index + 1, items.length - 1)]);
                    return;
                case 'ArrowUp':
                    event.preventDefault();
                    this.focusItem(menu, index < 0 ? items[items.length - 1] : items[Math.max(index - 1, 0)]);
                    return;
                case 'Home':
                case 'PageUp':
                    event.preventDefault();
                    this.focusItem(menu, items[0]);
                    return;
                case 'End':
                case 'PageDown':
                    event.preventDefault();
                    this.focusItem(menu, items[items.length - 1]);
                    return;
                case 'ArrowRight':
                    if (focusedItem?.getAttribute('aria-haspopup') === 'menu') {
                        event.preventDefault();
                        this.openSub(focusedItem, true);
                    }
                    return;
                case 'ArrowLeft':
                    if (openSubs.has(menu)) {
                        event.preventDefault();
                        const subTrigger = openSubs.get(menu).trigger;
                        this.closeSub(menu);
                        subTrigger.focus({ preventScroll: true });
                    }
                    return;
                case 'Tab':
                    event.preventDefault();
                    return;
                case 'Enter':
                case ' ':
                    if (!focusedItem) return;
                    if (event.key === ' ' && this.typeaheadFor(menu).getBuffer()) break;
                    if (focusedItem.getAttribute('aria-haspopup') === 'menu') {
                        event.preventDefault();
                        this.openSub(focusedItem, true);
                        return;
                    }
                    // A link item follows its href on Enter natively; everything else is clicked here.
                    if (event.key === 'Enter' && focusedItem.tagName === 'A') return;
                    event.preventDefault();
                    focusedItem.click();
                    return;
                default:
                    break;
            }

            if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
                if (event.key === ' ' && !this.typeaheadFor(menu).getBuffer()) return;
                event.preventDefault();
                const match = this.typeaheadFor(menu).search(event.key, items, { activeIndex: index });
                if (match >= 0) this.focusItem(menu, items[match]);
            }
        },

        typeaheadFor(menu) {
            if (!typeaheads.has(menu)) {
                typeaheads.set(menu, createTypeahead({
                    getText: (item) => itemText(item),
                }));
            }
            return typeaheads.get(menu);
        },

        onMenuClick(event, menu) {
            const item = event.target.closest?.(ITEM_SELECTOR);
            if (!item || menuOf(item) !== menu) return;
            if (isDisabled(item)) {
                event.preventDefault();
                return;
            }
            if (item.getAttribute('aria-haspopup') === 'menu') {
                this.openSub(item, event.detail === 0);
                return;
            }

            const role = item.getAttribute('role');
            if (role === 'menuitemcheckbox') {
                const checked = item.getAttribute('aria-checked') !== 'true';
                this.setChecked(item, checked);
                this.dispatch('checked-change', { itemId: item.id || null, value: item.dataset.value ?? null, checked });
            } else if (role === 'menuitemradio') {
                const group = item.closest('[data-context-menu-radio-group]');
                if (item.getAttribute('aria-checked') !== 'true') {
                    group?.querySelectorAll('[role="menuitemradio"]').forEach((radio) => {
                        if (radio.closest('[data-context-menu-radio-group]') === group) this.setChecked(radio, radio === item);
                    });
                    if (group) group.dataset.value = item.dataset.value ?? '';
                    this.dispatch('value-change', { group: group?.dataset.name || group?.id || null, value: item.dataset.value ?? null });
                }
            }

            const selected = this.dispatch('select', {
                itemId: item.id || null,
                value: item.dataset.value ?? itemText(item),
            }, true);
            if (!selected.defaultPrevented) this.close(true);
        },

        setChecked(item, checked) {
            item.setAttribute('aria-checked', String(checked));
            item.dataset.state = checked ? 'checked' : 'unchecked';
        },

        // --- Helpers --------------------------------------------------------------------------------

        menus() {
            if (!content) return [];
            const subs = root.id
                ? Array.from(document.querySelectorAll(`[data-context-menu-sub-content][data-owner="${CSS.escape(root.id)}"]`))
                : [];
            return [content, ...subs];
        },

        items(menu) {
            return Array.from(menu.querySelectorAll(ITEM_SELECTOR))
                .filter((item) => menuOf(item) === menu && !isDisabled(item));
        },

        focusItem(menu, item) {
            if (!item) return;
            item.focus({ preventScroll: false });
            if (item.getAttribute('aria-haspopup') !== 'menu') this.closeSubsOf(menu);
        },

        pointReference(point) {
            return {
                getBoundingClientRect: () => ({
                    x: point.x, y: point.y, width: 0, height: 0,
                    top: point.y, left: point.x, right: point.x, bottom: point.y,
                }),
            };
        },

        async positionMenu(menu, reference, placement, mainAxis) {
            const result = await computePosition(reference, menu, {
                placement,
                strategy: 'fixed',
                middleware: [
                    offset({ mainAxis }),
                    flip({ fallbackPlacements: ['left-start'] }),
                    shift(),
                    size({
                        apply: ({ availableHeight }) => {
                            menu.style.setProperty('--rz-context-menu-content-available-height', `${Math.max(0, availableHeight)}px`);
                        },
                    }),
                ],
            });
            if (destroyed) return;
            const [side, align = 'center'] = result.placement.split('-');
            menu.dataset.side = side;
            menu.dataset.align = align;
            menu.style.left = `${result.x}px`;
            menu.style.top = `${result.y}px`;
            menu.style.setProperty('--rz-context-menu-content-transform-origin', `${side === 'right' ? 'left' : 'right'} top`);
        },

        dispatch(name, detail, cancelable = false) {
            const event = new CustomEvent(`rz:context-menu:${name}`, {
                bubbles: true,
                cancelable,
                detail: { id: root.id || null, ...detail },
            });
            root.dispatchEvent(event);
            return event;
        },
    };
}
