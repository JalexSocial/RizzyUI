import { createRovingFocusGroup } from '../../runtime/a11y/rovingFocusGroup.js';

/**
 * Toggle group (shadcn/ui Toggle Group, Radix ToggleGroup). Keeps the pressed values, renders each
 * item's state (`data-state`, `aria-pressed` or, in a single group, `aria-checked`), enables the
 * posted hidden input of each pressed item, and moves focus between items with the arrow keys.
 */
export default function rzToggleGroup() {
    let root = null;
    let roving = null;
    let onClick = null;

    return {
        /** The pressed values, in item order (writable). */
        values: [],
        // The values last applied to the items; a write that matches is a no-op (CSC-D2).
        _applied: [],

        init() {
            root = this.$el;
            this.values = this.normalize(this.parseValues(root.dataset.defaultValue));
            this._applied = [...this.values];
            this.renderItems();

            onClick = (event) => {
                const item = event.target.closest?.('[data-slot="toggle-group-item"]');
                if (!item || this.ownerOf(item) !== root || this.isItemDisabled(item)) return;
                this.toggleItem(item.dataset.value);
            };
            root.addEventListener('click', onClick);

            if (root.dataset.rovingFocus !== 'false') {
                const orientation = root.dataset.orientation === 'vertical' ? 'vertical' : 'horizontal';
                roving = createRovingFocusGroup(root, {
                    orientation,
                    loop: root.dataset.loop !== 'false',
                    getItems: () => this.items(),
                    isItemDisabled: (item) => this.isItemDisabled(item),
                });
                const items = this.items();
                const pressed = items.findIndex((item) => this.values.includes(item.dataset.value) && !this.isItemDisabled(item));
                if (pressed >= 0) roving.setActiveIndex(pressed);
            }

            // After the initial state: the server-rendered value is not a change (CSC-D3).
            this.$watch('values', (next) => this.onValuesWritten(next));
        },

        destroy() {
            if (root && onClick) root.removeEventListener('click', onClick);
            roving?.destroy();
            roving = null;
            onClick = null;
        },

        /** The value in a single group ('' when none), or the values in a multiple group. */
        value() {
            return this.isMultiple() ? [...this.values] : (this.values[0] ?? '');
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
            const key = String(value ?? '');
            if (!key) return;
            let next;
            if (this.isMultiple()) {
                next = this.values.includes(key) ? this.values.filter((v) => v !== key) : [...this.values, key];
            } else {
                next = this.values[0] === key ? [] : [key];
            }
            this.apply(this.normalize(next));
        },

        onValuesWritten(next) {
            const normalized = this.normalize(Array.isArray(next) ? next : [next]);
            if (this.same(normalized, this._applied)) {
                // A rejected or normalized write: show the applied state again.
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
            root.dispatchEvent(new CustomEvent('rz:toggle-group:change', {
                bubbles: true,
                detail: { id: root.id || null, value: this.value(), values: [...next] },
            }));
        },

        renderItems() {
            const single = !this.isMultiple();
            this.items().forEach((item) => {
                const pressed = this._applied.includes(item.dataset.value);
                item.dataset.state = pressed ? 'on' : 'off';
                item.setAttribute(single ? 'aria-checked' : 'aria-pressed', pressed ? 'true' : 'false');
                const input = item.querySelector(':scope > input[data-toggle-group-input]');
                if (input) input.disabled = !pressed || this.isItemDisabled(item);
            });
        },

        /** Keeps known, enabled values in item order; a single group keeps the first. */
        normalize(list) {
            const wanted = new Set((list || []).filter((v) => v !== null && v !== undefined && v !== '').map(String));
            const ordered = this.items()
                .filter((item) => wanted.has(item.dataset.value) && !this.isItemDisabled(item))
                .map((item) => item.dataset.value);
            const unique = [...new Set(ordered)];
            return this.isMultiple() ? unique : unique.slice(0, 1);
        },

        items() {
            return Array.from(root.querySelectorAll('[data-slot="toggle-group-item"]'))
                .filter((item) => this.ownerOf(item) === root);
        },

        ownerOf(item) {
            return item.closest('[x-data="rzToggleGroup"]');
        },

        isItemDisabled(item) {
            return item.disabled || item.hasAttribute('data-disabled');
        },

        isMultiple() {
            return root.dataset.type === 'multiple';
        },

        parseValues(json) {
            try {
                const parsed = JSON.parse(json || '[]');
                return Array.isArray(parsed) ? parsed : [];
            } catch {
                return [];
            }
        },

        same(left, right) {
            return left.length === right.length && left.every((v, i) => v === right[i]);
        },
    };
}
