import { registerDismissableLayer } from '../../runtime/a11y/dismissableLayer.js';
import { linkToTrigger, removeMissingReferences } from '../../runtime/a11y/triggerReference.js';
import { createActiveDescendant } from '../../runtime/a11y/activeDescendant.js';
import { createTypeahead } from '../../runtime/a11y/typeahead.js';
import { autoUpdate, computePosition, flip, offset, shift, size } from '@floating-ui/dom';

const PAGE_STEP = 10;

// The side the popup grows from, for its transform origin.
const ORIGINS = {
    top: 'bottom',
    bottom: 'top',
    left: 'right',
    right: 'left',
};

function itemLabel(item) {
    if (!item) return '';
    return item.dataset.label || item.querySelector('[data-slot="select-item-text"]')?.textContent?.trim() || '';
}

function isDisabledItem(item) {
    return item.getAttribute('aria-disabled') === 'true';
}

/**
 * RzSelect: a select-only combobox (WAI-ARIA APG). The trigger keeps focus and points at the highlighted
 * option with aria-activedescendant; the list is teleported to <body> and placed with Floating UI.
 */
export default function rzSelect() {
    return {
        open: false,
        value: '',
        label: '',
        placeholder: '',
        // '' while the placeholder shows (the trigger's data-placeholder), null otherwise.
        placeholderState: null,
        ariaExpanded: 'false',
        dataState: 'closed',
        side: 'bottom',
        // An object, so Alpine applies it with style.setProperty, which a CSP allows.
        contentStyle: {},
        canScrollUp: false,
        canScrollDown: false,
        _scrollTimer: null,
        // The select's root. Methods run from handlers on child elements, where Alpine's $el is that element.
        _root: null,
        _trigger: null,
        _content: null,
        _input: null,
        _active: null,
        _typeahead: null,
        _cleanupAutoUpdate: null,
        _unregisterLayer: null,

        init() {
            this._root = this.$el;
            this.value = this.$el.dataset.value ?? '';
            this.placeholder = this.$el.dataset.placeholderText ?? '';
            this.label = this.$el.querySelector('[data-slot="select-value"]')?.textContent?.trim() ?? '';
            this.placeholderState = this.value ? null : '';
            this._trigger = this.$el.querySelector('[data-select-trigger]');
            this._input = this.$el.querySelector('[data-select-input]');
            this._typeahead = createTypeahead({
                getText: (item) => itemLabel(item),
                getActiveIndex: () => this._active?.getActiveIndex() ?? -1,
            });

            // SelectContent is teleported: its items exist once Alpine has initialized the template.
            this.$nextTick(() => this.syncFromItems());
        },

        destroy() {
            this.teardown();
        },

        getContent() {
            const id = this._root?.dataset.contentId;
            return id ? document.getElementById(id) : null;
        },

        getItems() {
            const content = this._content ?? this.getContent();
            return content ? Array.from(content.querySelectorAll('[data-select-item]')) : [];
        },

        getEnabledItems() {
            return this.getItems().filter((item) => !isDisabledItem(item));
        },

        // Marks the selected item and shows its text; drops label references of groups without a label.
        syncFromItems() {
            const items = this.getItems();
            let selected = null;
            for (const item of items) {
                const isSelected = this.value !== '' && item.dataset.value === this.value;
                item.setAttribute('aria-selected', isSelected ? 'true' : 'false');
                if (isSelected) selected = item;
            }

            if (selected) {
                this.label = itemLabel(selected);
                this.placeholderState = null;
            } else if (this.value === '') {
                this.label = this.placeholder;
                this.placeholderState = '';
            }

            const content = this.getContent();
            content?.querySelectorAll('[data-slot="select-group"]').forEach((group) => removeMissingReferences(group, ['aria-labelledby']));
        },

        isDisabled() {
            return !this._trigger || this._trigger.disabled;
        },

        toggle() {
            if (this.open) {
                this.hide();
                return;
            }
            void this.show('selected');
        },

        async show(target = 'selected') {
            if (this.open || this.isDisabled()) return;

            this.open = true;
            this.ariaExpanded = 'true';
            this.dataState = 'open';
            this.contentStyle = { position: 'absolute', left: '0px', top: '0px', visibility: 'hidden' };

            await this.$nextTick();
            const content = this.getContent();
            if (!content || !this.open) return;

            this._content = content;
            linkToTrigger(this._trigger, content);
            this.registerLayer();

            // Placed before an option is highlighted: highlighting scrolls the option into view.
            await this.updatePosition();
            this.startAutoUpdate();
            this.updateScrollButtons();

            this._active?.destroy();
            this._active = createActiveDescendant(this._trigger, this.getEnabledItems(), {
                container: content,
                getOptionId: (option) => option.id,
            });

            const items = this._active.getOptions();
            let item = null;
            if (target === 'first') item = items[0];
            else if (target === 'last') item = items[items.length - 1];
            else item = items.find((option) => option.dataset.value === this.value) ?? items[0];
            this.highlight(item ?? null);
        },

        hide() {
            if (!this.open) return;
            this.open = false;
            this.ariaExpanded = 'false';
            this.dataState = 'closed';
            this.teardown();
        },

        teardown() {
            this.stopScrolling();
            this.canScrollUp = false;
            this.canScrollDown = false;
            this.teardownAutoUpdate();
            this.unregisterLayer();
            for (const item of this.getItems()) item.removeAttribute('data-highlighted');
            if (this._active) {
                this._active.clear();
                this._active.destroy();
                this._active = null;
            }
        },

        // Moves the highlight (data-highlighted, aria-activedescendant) to an option.
        // Shows the scroll buttons at the ends of a list that can scroll further that way, as Radix's select does.
        updateScrollButtons() {
            const content = this._content;
            if (!content || !this.open) return;
            const max = content.scrollHeight - content.clientHeight;
            this.canScrollUp = content.scrollTop > 0;
            this.canScrollDown = Math.ceil(content.scrollTop) < max - 1;
            if (!this.canScrollUp && !this.canScrollDown) this.stopScrolling();
        },

        startScrollUp() {
            this.startScrolling(-1);
        },

        startScrollDown() {
            this.startScrolling(1);
        },

        // Scrolls the list by about an item every 50 ms while the pointer stays on a scroll button.
        startScrolling(direction) {
            this.stopScrolling();
            const content = this._content;
            if (!content) return;
            const step = this.getItems()[0]?.offsetHeight || 32;
            this._scrollTimer = setInterval(() => {
                content.scrollTop += direction * step;
                this.updateScrollButtons();
                if ((direction < 0 && !this.canScrollUp) || (direction > 0 && !this.canScrollDown)) this.stopScrolling();
            }, 50);
        },

        stopScrolling() {
            if (this._scrollTimer) {
                clearInterval(this._scrollTimer);
                this._scrollTimer = null;
            }
        },

        highlight(item) {
            if (!this._active) return;
            if (item) {
                this._active.setActiveOption(item);
            } else {
                this._active.clear();
            }
            this.markHighlighted();
        },

        markHighlighted() {
            const active = this._active?.getActiveOption() ?? null;
            for (const item of this.getItems()) {
                if (item === active) item.setAttribute('data-highlighted', '');
                else item.removeAttribute('data-highlighted');
            }
        },

        select(item) {
            if (!item || isDisabledItem(item)) return;

            const value = item.dataset.value ?? '';
            const changed = value !== this.value;
            this.value = value;
            this.label = itemLabel(item);
            this.placeholderState = null;
            for (const option of this.getItems()) {
                option.setAttribute('aria-selected', option === item ? 'true' : 'false');
            }

            this.hide();
            this._trigger?.focus();

            if (!changed) return;
            if (this._input) {
                this._input.value = value;
                this._input.dispatchEvent(new Event('input', { bubbles: true }));
                this._input.dispatchEvent(new Event('change', { bubbles: true }));
            }
            this._root?.dispatchEvent(new CustomEvent('rz:select:change', {
                bubbles: true,
                detail: { id: this._root?.id, value },
            }));
        },

        selectActive() {
            this.select(this._active?.getActiveOption() ?? null);
        },

        async onTriggerKeydown(event) {
            const key = event.key;

            if (!this.open) {
                if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Enter' || key === ' ') {
                    event.preventDefault();
                    await this.show('selected');
                } else if (key === 'Home' || key === 'End') {
                    event.preventDefault();
                    await this.show(key === 'Home' ? 'first' : 'last');
                } else if (this.isTypeaheadKey(event)) {
                    event.preventDefault();
                    await this.show('selected');
                    this.typeahead(key);
                }
                return;
            }

            switch (key) {
                case 'ArrowDown':
                    event.preventDefault();
                    if (!event.altKey) this.move(1);
                    return;
                case 'ArrowUp':
                    event.preventDefault();
                    if (event.altKey) this.selectActive();
                    else this.move(-1);
                    return;
                case 'Home':
                    event.preventDefault();
                    this._active?.first();
                    this.markHighlighted();
                    return;
                case 'End':
                    event.preventDefault();
                    this._active?.last();
                    this.markHighlighted();
                    return;
                case 'PageDown':
                    event.preventDefault();
                    this.move(PAGE_STEP);
                    return;
                case 'PageUp':
                    event.preventDefault();
                    this.move(-PAGE_STEP);
                    return;
                case 'Enter':
                    event.preventDefault();
                    this.selectActive();
                    return;
                case 'Tab':
                    // APG: Tab chooses the highlighted option and moves focus on as usual.
                    this.selectActive();
                    return;
                case 'Escape':
                    event.preventDefault();
                    this.hide();
                    return;
                case ' ':
                    // A space continues a typed search; otherwise it chooses the highlighted option.
                    event.preventDefault();
                    if (this._typeahead.getBuffer()) this.typeahead(key);
                    else this.selectActive();
                    return;
                default:
                    if (this.isTypeaheadKey(event)) {
                        event.preventDefault();
                        this.typeahead(key);
                    }
            }
        },

        isTypeaheadKey(event) {
            return event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey;
        },

        move(step) {
            if (!this._active) return;
            const items = this._active.getOptions();
            if (!items.length) return;
            const current = this._active.getActiveIndex();
            const next = current < 0 ? (step > 0 ? 0 : items.length - 1) : Math.max(0, Math.min(items.length - 1, current + step));
            this._active.setActiveIndex(next);
            this.markHighlighted();
        },

        typeahead(key) {
            if (!this._active) return;
            const items = this._active.getOptions();
            const index = this._typeahead.search(key, items);
            if (index >= 0) {
                this._active.setActiveIndex(index);
                this.markHighlighted();
            }
        },

        highlightFromPointer(event) {
            const item = event.currentTarget;
            if (!item || isDisabledItem(item) || this._active?.getActiveOption() === item) return;
            this.highlight(item);
        },

        selectFromPointer(event) {
            this.select(event.currentTarget);
        },

        // Keeps focus on the trigger when the list is clicked.
        keepTriggerFocus(event) {
            event.preventDefault();
        },

        registerLayer() {
            this.unregisterLayer();
            if (!this._content) return;

            this._unregisterLayer = registerDismissableLayer({
                id: this._root?.id || undefined,
                root: this._content,
                // A press on the trigger is left to its click, which closes the list.
                onOutsidePointer: (event) => {
                    if (this._trigger?.contains(event.target)) event.preventDefault();
                },
                onDismiss: () => this.hide(),
            });
        },

        unregisterLayer() {
            if (this._unregisterLayer) {
                this._unregisterLayer();
                this._unregisterLayer = null;
            }
        },

        startAutoUpdate() {
            this.teardownAutoUpdate();
            if (!this._trigger || !this._content) return;
            this._cleanupAutoUpdate = autoUpdate(this._trigger, this._content, () => {
                void this.updatePosition();
            });
        },

        teardownAutoUpdate() {
            if (this._cleanupAutoUpdate) {
                this._cleanupAutoUpdate();
                this._cleanupAutoUpdate = null;
            }
        },

        async updatePosition() {
            if (!this._trigger || !this._content || !this.open) return;

            let availableHeight = 0;
            let triggerWidth = 0;
            const { x, y, placement } = await computePosition(this._trigger, this._content, {
                placement: 'bottom-start',
                strategy: 'absolute',
                middleware: [
                    offset(4),
                    flip({ padding: 8 }),
                    shift({ padding: 8 }),
                    size({
                        padding: 8,
                        apply({ availableHeight: height, rects }) {
                            availableHeight = height;
                            triggerWidth = rects.reference.width;
                        },
                    }),
                ],
            });

            const side = placement.split('-')[0];
            this.side = side;
            // shadcn/ui's classes read Radix's custom properties; the select sets them.
            this.contentStyle = {
                position: 'absolute',
                left: `${x}px`,
                top: `${y}px`,
                '--radix-select-trigger-width': `${triggerWidth}px`,
                '--radix-select-content-available-height': `${Math.max(0, Math.floor(availableHeight))}px`,
                '--radix-select-content-transform-origin': ORIGINS[side] ?? 'top',
            };
        },
    };
}
