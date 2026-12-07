const AUTOSCROLL_FLAG_MS = 180;
const RELEASE_KEYS = new Set(['ArrowDown', 'ArrowUp', 'End', 'Home', 'PageDown', 'PageUp', ' ']);

/**
 * Message scroller (shadcn/ui Message Scroller, @shadcn/react/message-scroller). A scrolling transcript
 * that opens at its end (or start, or the last anchor), follows new content while the reader is at
 * the bottom when `data-auto-scroll` is on, stops following as soon as the reader scrolls, wheels,
 * touches or presses a scrolling key, and lines a newly added anchor item (usually the user's own
 * message) up under the top edge with a peek of the previous message. Rows prepended above the
 * reading position (an htmx "load older" swap) keep the reader where they were.
 *
 * Modes: `following` (pinned to the end), `free` (the reader scrolls), `anchored` (an anchor was lined
 * up; new content grows below it without moving it) and `settling` (after `scrollToMessage`).
 */
export default function rzMessageScroller() {
    let root = null;
    let viewport = null;
    let content = null;
    let spacer = null;
    let mode = 'free';
    let listeners = [];
    let resizeObserver = null;
    let mutationObserver = null;
    let frame = 0;
    let autoscrollTimer = null;
    let lastScrollTop = 0;
    let positioned = false;
    let reading = null;
    let anchorTarget = null;
    let destroyed = false;

    const listen = (target, type, handler, options) => {
        target.addEventListener(type, handler, options);
        listeners.push(() => target.removeEventListener(type, handler, options));
    };
    const owned = (el) => el.closest('[x-data="rzMessageScroller"]') === root;
    const num = (value, fallback) => {
        const parsed = Number.parseFloat(value);
        return Number.isFinite(parsed) ? parsed : fallback;
    };

    return {
        /** Whether the transcript can scroll toward its start (read-only). */
        canScrollStart: false,
        /** Whether the transcript can scroll toward its end; false while following new content (read-only). */
        canScrollEnd: false,

        init() {
            root = this.$el;
            viewport = Array.from(root.querySelectorAll('[data-message-scroller-viewport]')).find(owned) ?? null;
            content = viewport ? Array.from(viewport.querySelectorAll('[data-message-scroller-content]')).find(owned) ?? null : null;
            if (!viewport || !content) return;
            spacer = Array.from(content.children).find((el) => el.hasAttribute('data-message-scroller-spacer')) ?? null;
            mode = this.autoScroll() ? 'following' : 'free';

            listen(viewport, 'scroll', () => this.onScroll(), { passive: true });
            listen(viewport, 'wheel', () => this.release(), { passive: true });
            listen(viewport, 'touchmove', () => this.release(), { passive: true });
            listen(viewport, 'keydown', (event) => { if (RELEASE_KEYS.has(event.key)) this.release(); });
            listen(root, 'click', (event) => this.onButtonClick(event));

            resizeObserver = new ResizeObserver(() => this.schedule());
            resizeObserver.observe(viewport);
            resizeObserver.observe(content);
            mutationObserver = new MutationObserver((records) => this.onMutations(records));
            mutationObserver.observe(content, { childList: true });

            this.$nextTick(() => this.layout());
        },

        destroy() {
            destroyed = true;
            cancelAnimationFrame(frame);
            clearTimeout(autoscrollTimer);
            resizeObserver?.disconnect();
            mutationObserver?.disconnect();
            listeners.forEach((remove) => remove());
            listeners = [];
        },

        /** Scrolls to the end of the transcript and, with auto-scroll on, follows new content again. */
        scrollToEnd(behavior = 'auto') {
            if (!viewport) return false;
            anchorTarget = null;
            if (this.autoScroll()) mode = 'following';
            this.setSpacer(0);
            this.flagAutoscrolling();
            this.scrollTo(this.maxScroll(), behavior);
            return true;
        },

        /** Scrolls to the start of the transcript. */
        scrollToStart(behavior = 'auto') {
            if (!viewport) return false;
            mode = 'free';
            anchorTarget = null;
            this.scrollTo(0, behavior);
            return true;
        },

        /** Scrolls the item with the given `MessageId` to the top of the viewport. */
        scrollToMessage(messageId, behavior = 'auto') {
            const item = this.items().find((el) => el.dataset.messageId === String(messageId));
            if (!item) return false;
            mode = 'settling';
            anchorTarget = null;
            this.scrollTo(this.itemTop(item) - this.scrollMargin(), behavior);
            return true;
        },

        // --- Layout ---------------------------------------------------------------------------------

        schedule() {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => this.layout());
        },

        layout() {
            if (destroyed || !viewport) return;
            if (!positioned) {
                if (!this.items().length) {
                    this.setPending(false);
                } else {
                    positioned = true;
                    this.applyDefaultPosition();
                    this.setPending(false);
                }
            } else if (anchorTarget && mode === 'anchored') {
                this.alignAnchor(anchorTarget, 'auto');
            } else if (mode === 'following') {
                this.scrollTo(this.maxScroll(), 'auto');
            }
            this.trimSpacer();
            this.updateScrollable();
            this.recordReading();
        },

        applyDefaultPosition() {
            const position = root.dataset.defaultScrollPosition || 'end';
            if (position === 'start') {
                this.scrollTo(0, 'auto');
                return;
            }
            if (position === 'last-anchor') {
                const anchors = this.items().filter((el) => el.dataset.scrollAnchor === 'true');
                const last = anchors[anchors.length - 1];
                if (last && this.contentBottom() - this.itemTop(last) > viewport.clientHeight) {
                    mode = 'anchored';
                    anchorTarget = last;
                    this.alignAnchor(last, 'auto');
                    return;
                }
            }
            this.scrollToEnd('auto');
        },

        onMutations(records) {
            // Content appended with a `beforeend` swap lands after the spacer; keep the spacer last.
            if (spacer && spacer.parentElement === content && spacer !== content.lastElementChild) content.appendChild(spacer);

            const added = records.flatMap((record) => Array.from(record.addedNodes))
                .filter((node) => node.nodeType === 1 && node.hasAttribute?.('data-message-scroller-item'));

            if (positioned && added.length) {
                // Rows added before the row the reader was looking at: keep that row in place.
                if (reading?.el?.isConnected && added.some((node) => node.compareDocumentPosition(reading.el) & Node.DOCUMENT_POSITION_FOLLOWING)
                    && root.dataset.preserveScrollOnPrepend !== 'false' && mode !== 'following') {
                    const offset = this.itemTop(reading.el) - viewport.scrollTop;
                    viewport.scrollTop += offset - reading.offset;
                }

                const anchors = added.filter((node) => node.dataset.scrollAnchor === 'true');
                if (mode === 'following' && this.autoScroll()) {
                    if (anchors.length === 1) {
                        mode = 'anchored';
                        anchorTarget = anchors[0];
                    } else if (anchors.length > 1) {
                        anchorTarget = null;
                    }
                }
            }
            this.schedule();
        },

        alignAnchor(item, behavior) {
            const target = Math.max(0, this.itemTop(item) - this.scrollMargin() - this.peek());
            const needed = target + viewport.clientHeight - this.contentBottom();
            this.setSpacer(Math.max(0, needed));
            this.scrollTo(target, behavior);
        },

        // The spacer lets an anchor reach the top while the content below it is short; as content
        // grows (or the reader scrolls up) it shrinks back without moving the visible rows.
        trimSpacer() {
            if (!spacer || spacer.hidden) return;
            if (mode === 'anchored' && anchorTarget) return;
            const needed = viewport.scrollTop + viewport.clientHeight - this.contentBottom();
            this.setSpacer(Math.max(0, Math.min(this.spacerHeight(), needed)));
        },

        setSpacer(height) {
            if (!spacer) return;
            const rounded = Math.round(height);
            spacer.hidden = rounded <= 0;
            spacer.style.height = rounded > 0 ? `${rounded}px` : '';
        },

        spacerHeight() {
            return spacer && !spacer.hidden ? spacer.offsetHeight : 0;
        },

        // --- Scroll state ---------------------------------------------------------------------------

        onScroll() {
            const top = viewport.scrollTop;
            const movedUp = top < lastScrollTop - 0.5;
            lastScrollTop = top;
            const threshold = this.threshold();
            const atEnd = this.maxScroll() - top <= threshold;

            if (movedUp && mode === 'following' && !root.hasAttribute('data-autoscrolling') && !atEnd) mode = 'free';
            if (atEnd && this.autoScroll() && mode === 'free') mode = 'following';

            this.trimSpacer();
            this.updateScrollable();
            this.recordReading();
        },

        release() {
            if (mode !== 'free') {
                mode = 'free';
                anchorTarget = null;
                this.updateScrollable();
            }
        },

        updateScrollable() {
            const threshold = this.threshold();
            const start = viewport.scrollTop > threshold;
            const end = mode !== 'following' && this.contentBottom() - viewport.scrollTop - viewport.clientHeight > threshold;
            const value = [start ? 'start' : '', end ? 'end' : ''].filter(Boolean).join(' ');
            [root, viewport].forEach((el) => {
                if (value) el.dataset.scrollable = value;
                else delete el.dataset.scrollable;
            });

            this.buttons().forEach((button) => {
                const active = button.dataset.direction === 'start' ? start : end;
                button.dataset.active = String(active);
                button.inert = !active;
                button.tabIndex = active ? 0 : -1;
            });

            if (start !== this.canScrollStart || end !== this.canScrollEnd) {
                this.canScrollStart = start;
                this.canScrollEnd = end;
                root.dispatchEvent(new CustomEvent('rz:message-scroller:scrollable-change', {
                    bubbles: true,
                    detail: { id: root.id || null, start, end },
                }));
            }
        },

        // The first row whose bottom is below the viewport top, and its offset, for prepend preservation.
        recordReading() {
            const top = viewport.scrollTop;
            const row = this.items().find((el) => this.itemTop(el) + el.offsetHeight > top);
            reading = row ? { el: row, offset: this.itemTop(row) - top } : null;
        },

        onButtonClick(event) {
            const button = event.target.closest?.('[data-message-scroller-button]');
            if (!button || !owned(button) || event.defaultPrevented) return;
            const behavior = button.dataset.behavior || 'smooth';
            button.blur();
            if (button.dataset.direction === 'start') this.scrollToStart(behavior);
            else this.scrollToEnd(behavior);
        },

        // --- Helpers --------------------------------------------------------------------------------

        scrollTo(top, behavior) {
            const target = Math.max(0, Math.min(top, this.maxScroll()));
            if (Math.abs(viewport.scrollTop - target) <= 0.5) {
                viewport.scrollTop = target;
                return;
            }
            viewport.scrollTo({ top: target, behavior });
            lastScrollTop = behavior === 'smooth' ? lastScrollTop : viewport.scrollTop;
        },

        flagAutoscrolling() {
            [root, viewport].forEach((el) => { el.dataset.autoscrolling = ''; });
            clearTimeout(autoscrollTimer);
            autoscrollTimer = setTimeout(() => {
                [root, viewport].forEach((el) => { delete el.dataset.autoscrolling; });
            }, AUTOSCROLL_FLAG_MS);
        },

        setPending(pending) {
            [root, viewport].forEach((el) => {
                if (pending) el.dataset.pendingScroll = '';
                else delete el.dataset.pendingScroll;
            });
        },

        items() {
            return Array.from(content.children).filter((el) => el.hasAttribute('data-message-scroller-item'));
        },

        buttons() {
            return Array.from(root.querySelectorAll('[data-message-scroller-button]')).filter(owned);
        },

        itemTop(item) {
            return item.getBoundingClientRect().top - viewport.getBoundingClientRect().top + viewport.scrollTop;
        },

        contentBottom() {
            const rect = content.getBoundingClientRect();
            const viewportTop = viewport.getBoundingClientRect().top;
            return rect.bottom - viewportTop + viewport.scrollTop - this.spacerHeight();
        },

        maxScroll() {
            return Math.max(0, viewport.scrollHeight - viewport.clientHeight);
        },

        autoScroll() {
            return root.dataset.autoScroll === 'true';
        },

        threshold() {
            return num(root.dataset.scrollEdgeThreshold, 8);
        },

        peek() {
            return num(root.dataset.scrollPreviousItemPeek, 64);
        },

        scrollMargin() {
            return num(root.dataset.scrollMargin, 0);
        },
    };
}
