import { autoUpdate, computePosition, flip, offset, shift } from '@floating-ui/dom';
import { registerDismissableLayer } from '../../runtime/a11y/dismissableLayer.js';

/**
 * Hover card (shadcn/ui Hover Card, Radix HoverCard). Opens after a delay when a mouse or pen rests on
 * the trigger or the trigger receives focus, stays open while the pointer is over the trigger or the
 * card, closes after a delay when it leaves both, and closes at once on Escape or an outside click.
 * The card is teleported to <body> and positioned with Floating UI; the exit animation plays before
 * the card is hidden.
 */
export default function rzHoverCard() {
    let root = null;
    let trigger = null;
    let content = null;
    let openTimer = null;
    let closeTimer = null;
    let cleanupAutoUpdate = null;
    let unregisterLayer = null;
    let listeners = [];
    let destroyed = false;

    const listen = (target, type, handler) => {
        target.addEventListener(type, handler);
        listeners.push(() => target.removeEventListener(type, handler));
    };

    return {
        /** Whether the card is open (read-only; use `show()` and `hide()`). */
        open: false,

        init() {
            root = this.$el;
            trigger = this.findTrigger();
            this.$nextTick(() => {
                if (destroyed) return;
                content = this.findContent();
                this.bind();
                if (root.dataset.defaultOpen === 'true') this.setOpen(true);
            });
        },

        destroy() {
            destroyed = true;
            this.clearTimers();
            this.stopPositioning();
            unregisterLayer?.();
            unregisterLayer = null;
            listeners.forEach((remove) => remove());
            listeners = [];
        },

        /** Opens the card now. */
        show() {
            this.clearTimers();
            this.setOpen(true);
        },

        /** Closes the card now. */
        hide() {
            this.clearTimers();
            this.setOpen(false);
        },

        bind() {
            if (!trigger || !content) return;
            const isTouch = (event) => event.pointerType === 'touch';

            listen(trigger, 'pointerenter', (event) => { if (!isTouch(event)) this.scheduleOpen(); });
            listen(trigger, 'pointerleave', (event) => { if (!isTouch(event)) this.scheduleClose(); });
            listen(trigger, 'focus', () => this.scheduleOpen());
            listen(trigger, 'blur', () => this.scheduleClose());
            // A touch tap should not open a preview; the link works as a link.
            listen(trigger, 'touchstart', () => this.clearTimers(), { passive: true });
            listen(content, 'pointerenter', (event) => { if (!isTouch(event)) this.clearTimers(); });
            listen(content, 'pointerleave', (event) => { if (!isTouch(event)) this.scheduleClose(); });
            listen(content, 'animationend', () => this.afterAnimation());
        },

        scheduleOpen() {
            clearTimeout(closeTimer);
            closeTimer = null;
            if (this.open || openTimer) return;
            openTimer = setTimeout(() => {
                openTimer = null;
                this.setOpen(true);
            }, this.delay('openDelay', 700));
        },

        scheduleClose() {
            clearTimeout(openTimer);
            openTimer = null;
            if (!this.open || closeTimer) return;
            closeTimer = setTimeout(() => {
                closeTimer = null;
                this.setOpen(false);
            }, this.delay('closeDelay', 300));
        },

        clearTimers() {
            clearTimeout(openTimer);
            clearTimeout(closeTimer);
            openTimer = null;
            closeTimer = null;
        },

        setOpen(next) {
            if (destroyed || !content || next === this.open) return;
            this.open = next;
            const state = next ? 'open' : 'closed';
            content.dataset.state = state;
            if (trigger) trigger.dataset.state = state;

            if (next) {
                content.hidden = false;
                this.startPositioning();
                unregisterLayer = registerDismissableLayer({
                    id: root.id || undefined,
                    root: content,
                    // Escape or an outside click: close now, without the delay.
                    onDismiss: () => this.hide(),
                });
            } else {
                unregisterLayer?.();
                unregisterLayer = null;
                // The exit animation hides the card when it ends; without an animation, hide it now.
                if (!this.hasAnimation()) this.afterAnimation();
            }

            root.dispatchEvent(new CustomEvent('rz:hover-card:open-change', {
                bubbles: true,
                detail: { id: root.id || null, open: next },
            }));
        },

        afterAnimation() {
            if (this.open || !content) return;
            content.hidden = true;
            this.stopPositioning();
        },

        hasAnimation() {
            const style = getComputedStyle(content);
            return style.animationName !== 'none' && parseFloat(style.animationDuration) > 0;
        },

        startPositioning() {
            this.stopPositioning();
            if (!trigger || !content) return;
            cleanupAutoUpdate = autoUpdate(trigger, content, () => { void this.position(); });
        },

        stopPositioning() {
            cleanupAutoUpdate?.();
            cleanupAutoUpdate = null;
        },

        async position() {
            if (!trigger || !content || content.hidden) return;
            const side = content.dataset.preferredSide || 'bottom';
            const align = content.dataset.preferredAlign || 'center';
            const placement = align === 'center' ? side : `${side}-${align}`;
            const avoid = content.dataset.avoidCollisions !== 'false';
            const padding = Number(content.dataset.collisionPadding) || 0;
            const middleware = [offset({
                mainAxis: Number(content.dataset.sideOffset) || 0,
                alignmentAxis: Number(content.dataset.alignOffset) || 0,
            })];
            if (avoid) middleware.push(flip({ padding }), shift({ padding }));

            const result = await computePosition(trigger, content, { placement, strategy: 'absolute', middleware });
            if (destroyed || !content) return;
            const [actualSide, actualAlign = 'center'] = result.placement.split('-');
            content.dataset.side = actualSide;
            content.dataset.align = actualAlign;
            content.style.left = `${result.x}px`;
            content.style.top = `${result.y}px`;
            content.style.setProperty('--rz-hover-card-transform-origin', this.transformOrigin(actualSide, actualAlign));
        },

        transformOrigin(side, align) {
            const cross = align === 'start' ? 'start' : align === 'end' ? 'end' : 'center';
            const vertical = side === 'top' || side === 'bottom';
            const crossValue = vertical
                ? (cross === 'start' ? 'left' : cross === 'end' ? 'right' : 'center')
                : (cross === 'start' ? 'top' : cross === 'end' ? 'bottom' : 'center');
            const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }[side];
            return vertical ? `${crossValue} ${opposite}` : `${opposite} ${crossValue}`;
        },

        findTrigger() {
            return Array.from(root.querySelectorAll('[data-hover-card-trigger]'))
                .find((el) => el.closest('[x-data="rzHoverCard"]') === root) ?? null;
        },

        findContent() {
            const id = root.dataset.contentId;
            return id ? document.getElementById(id) : null;
        },

        delay(name, fallback) {
            const value = Number(root.dataset[name]);
            return Number.isFinite(value) && value >= 0 ? value : fallback;
        },
    };
}
