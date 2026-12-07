const EPSILON = 0.001;

/**
 * Resizable panel group (shadcn/ui Resizable, react-resizable-panels; APG Window Splitter pattern).
 * Panels are the group's direct `[data-resizable-panel]` children and handles its direct
 * `[data-resizable-handle]` children, in document order. Sizes are percentages of the group that
 * always add up to 100. Dragging a handle, or pressing an arrow key on it, grows the panel on one
 * side and shrinks the panels on the other side, nearest first, within their min and max sizes. A
 * collapsible panel snaps to its collapsed size when it is dragged past half of its minimum size.
 */
export default function rzResizablePanelGroup() {
    let root = null;
    let panels = [];
    let handles = [];
    let constraints = [];
    let listeners = [];
    let drag = null;
    let destroyed = false;
    let expandedSizes = new Map();

    const listen = (target, type, handler, options) => {
        target.addEventListener(type, handler, options);
        listeners.push(() => target.removeEventListener(type, handler, options));
    };

    const round = (value) => Math.round(value * 1000) / 1000;
    const number = (value, fallback) => {
        const parsed = Number.parseFloat(value);
        return Number.isFinite(parsed) ? parsed : fallback;
    };

    return {
        /** The panel sizes in percent, in document order (read-only). */
        layout: [],

        init() {
            root = this.$el;
            panels = Array.from(root.children).filter((el) => el.hasAttribute('data-resizable-panel'));
            handles = Array.from(root.children).filter((el) => el.hasAttribute('data-resizable-handle'));
            constraints = panels.map((panel) => ({
                min: number(panel.dataset.minSize, 0),
                max: number(panel.dataset.maxSize, 100),
                collapsible: panel.dataset.collapsible === 'true',
                collapsedSize: number(panel.dataset.collapsedSize, 0),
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
            return root.dataset.orientation === 'vertical';
        },

        initialLayout() {
            const defaults = panels.map((panel) => number(panel.dataset.defaultSize, NaN));
            const assigned = defaults.filter(Number.isFinite).reduce((sum, size) => sum + size, 0);
            const unsized = defaults.filter((size) => !Number.isFinite(size)).length;
            const share = unsized ? Math.max(0, 100 - assigned) / unsized : 0;
            return this.normalize(defaults.map((size) => (Number.isFinite(size) ? size : share)));
        },

        // Scales the layout so it adds up to 100 and clamps each panel to its constraints.
        normalize(sizes) {
            const total = sizes.reduce((sum, size) => sum + size, 0);
            const scaled = total > 0 ? sizes.map((size) => (size / total) * 100) : sizes.map(() => 100 / sizes.length);
            return scaled.map((size, index) => this.clamp(index, size));
        },

        clamp(index, size) {
            const { min, max, collapsible, collapsedSize } = constraints[index];
            if (collapsible && size <= collapsedSize + EPSILON) return collapsedSize;
            return Math.min(max, Math.max(min, size));
        },

        apply(next, notify) {
            const layout = next.map(round);
            const changed = layout.length !== this.layout.length || layout.some((size, index) => Math.abs(size - this.layout[index]) > EPSILON);
            if (!changed && this.layout.length) return;
            this.layout = layout;

            panels.forEach((panel, index) => {
                const size = layout[index];
                panel.style.flex = `${size} 1 0px`;
                panel.dataset.panelSize = String(size);
                const collapsed = constraints[index].collapsible && size <= constraints[index].collapsedSize + EPSILON;
                panel.dataset.state = collapsed ? 'collapsed' : 'expanded';
            });

            handles.forEach((handle) => {
                const before = this.panelBefore(handle);
                if (before < 0) return;
                const panel = panels[before];
                if (panel.id) handle.setAttribute('aria-controls', panel.id);
                handle.setAttribute('aria-valuenow', String(Math.round(layout[before])));
                handle.setAttribute('aria-valuemin', String(Math.round(constraints[before].collapsible ? constraints[before].collapsedSize : constraints[before].min)));
                handle.setAttribute('aria-valuemax', String(Math.round(constraints[before].max)));
            });

            if (notify) {
                this.persist(layout);
                root.dispatchEvent(new CustomEvent('rz:resizable:layout-change', {
                    bubbles: true,
                    detail: { id: root.id || null, layout: layout.slice() },
                }));
            }
        },

        panelBefore(handle) {
            let el = handle.previousElementSibling;
            while (el && !el.hasAttribute('data-resizable-panel')) el = el.previousElementSibling;
            return el ? panels.indexOf(el) : -1;
        },

        // --- Resizing -------------------------------------------------------------------------------

        // Moves the boundary after panel `pivot` by `delta` percent (positive: toward the end).
        resize(base, pivot, delta) {
            const next = base.slice();
            if (Math.abs(delta) < EPSILON || pivot < 0 || pivot >= next.length - 1) return next;

            const growIndex = delta > 0 ? pivot : pivot + 1;
            const shrinkOrder = delta > 0
                ? next.map((_, i) => i).slice(pivot + 1)
                : next.map((_, i) => i).slice(0, pivot + 1).reverse();

            // The growing panel: a collapsed panel opens to its minimum once the drag passes halfway there.
            const grow = constraints[growIndex];
            let wanted = Math.abs(delta);
            const growFrom = next[growIndex];
            if (grow.collapsible && growFrom <= grow.collapsedSize + EPSILON && grow.min > grow.collapsedSize) {
                const toMin = grow.min - growFrom;
                if (wanted < toMin / 2) return next;
                wanted = Math.max(wanted, toMin);
            }
            wanted = Math.min(wanted, grow.max - growFrom);

            // The shrinking side gives up space nearest first.
            let taken = 0;
            for (const index of shrinkOrder) {
                if (taken >= wanted - EPSILON) break;
                const c = constraints[index];
                const size = next[index];
                const target = size - (wanted - taken);
                let nextSize = Math.max(c.min, target);
                if (c.collapsible && target < c.min && size > c.collapsedSize + EPSILON) {
                    nextSize = target < (c.min + c.collapsedSize) / 2 ? c.collapsedSize : c.min;
                }
                if (nextSize > size) nextSize = size;
                taken += size - nextSize;
                next[index] = nextSize;
            }

            next[growIndex] = growFrom + taken;
            return next;
        },

        bindHandle(handle) {
            listen(handle, 'pointerdown', (event) => this.startDrag(event, handle));
            listen(handle, 'keydown', (event) => this.onHandleKeyDown(event, handle));
            listen(handle, 'focus', () => { handle.dataset.separator = 'active'; });
            listen(handle, 'blur', () => { if (!drag) delete handle.dataset.separator; });
        },

        startDrag(event, handle) {
            if (event.button !== 0 || handle.hasAttribute('data-disabled')) return;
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
                userSelect: document.body.style.userSelect,
            };
            handle.dataset.separator = 'active';
            document.body.style.cursor = this.isVertical() ? 'ns-resize' : 'ew-resize';
            document.body.style.userSelect = 'none';
            const onMove = (moveEvent) => this.onDrag(moveEvent);
            const onUp = () => this.endDrag();
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
            window.addEventListener('pointercancel', onUp);
            drag.cleanup = () => {
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
                window.removeEventListener('pointercancel', onUp);
            };
        },

        onDrag(event) {
            if (!drag || destroyed || drag.length <= 0) return;
            const position = this.isVertical() ? event.clientY : event.clientX;
            const delta = ((position - drag.start) / drag.length) * 100;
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
            if (handle.hasAttribute('data-disabled')) return;
            const pivot = this.panelBefore(handle);
            if (pivot < 0) return;
            const step = number(root.dataset.keyboardStep, 10);
            const vertical = this.isVertical();
            let delta = null;

            switch (event.key) {
                case 'ArrowLeft': if (!vertical) delta = -step; break;
                case 'ArrowRight': if (!vertical) delta = step; break;
                case 'ArrowUp': if (vertical) delta = -step; break;
                case 'ArrowDown': if (vertical) delta = step; break;
                case 'Home': delta = -100; break;
                case 'End': delta = 100; break;
                case 'Enter': this.toggleCollapse(pivot); event.preventDefault(); return;
                default: return;
            }

            if (delta === null) return;
            event.preventDefault();
            this.apply(this.resize(this.layout, pivot, delta), true);
        },

        // Enter on a handle collapses the panel before it, or restores it to its last expanded size.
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

        // --- Persistence ----------------------------------------------------------------------------

        storageKey() {
            const id = root.dataset.autoSaveId;
            return id ? `rz-resizable:${id}:${panels.length}` : null;
        },

        restore() {
            const key = this.storageKey();
            if (!key) return null;
            try {
                const saved = JSON.parse(window.localStorage.getItem(key) ?? 'null');
                if (Array.isArray(saved) && saved.length === panels.length && saved.every(Number.isFinite)) {
                    return this.normalize(saved);
                }
            } catch {
                // Ignore unreadable or blocked storage.
            }
            return null;
        },

        persist(layout) {
            const key = this.storageKey();
            if (!key) return;
            try {
                window.localStorage.setItem(key, JSON.stringify(layout));
            } catch {
                // Ignore unavailable storage.
            }
        },
    };
}
