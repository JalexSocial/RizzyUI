import { registerDismissableLayer } from '../../runtime/a11y/dismissableLayer.js';
import { linkToTrigger } from '../../runtime/a11y/triggerReference.js';
import { autoUpdate, computePosition, flip, offset, shift } from '@floating-ui/dom';

export default function rzPopover() {
    return {
        open: false,
        // Focus trap of the teleported content, active only while open inside a modal dialog (see init).
        trapActive: false,
        ariaExpanded: 'false',
        dataState: 'closed',
        // An object, so Alpine applies it with style.setProperty, which a CSP allows (see rzColorSwatch).
        contentStyle: {},
        triggerEl: null,
        contentEl: null,
        _cleanupAutoUpdate: null,
        _unregisterLayer: null,

        init() {
            this.triggerEl = this.resolveTriggerElement();

            this.$watch('open', (value) => {
                // Inside a modal dialog the content (teleported to <body>) is outside the dialog's focus
                // trap, which would pull keyboard focus back out of it. A nested trap while open pauses the
                // dialog's trap; closing returns focus to the trigger.
                this.trapActive = value && !!this.$el.closest?.('[aria-modal="true"]');
                this.ariaExpanded = value.toString();
                this.dataState = value ? 'open' : 'closed';

                if (value) {
                    this.openPopover();
                    return;
                }

                this.closePopover();
            });
        },

        destroy() {
            this.teardownAutoUpdate();
            this.unregisterLayer();
        },

        toggle() {
            this.open = !this.open;
            if (!this.open) {
                this.$nextTick(() => this.restoreTriggerFocus());
            }
        },

        async openPopover() {
            this.triggerEl = this.resolveTriggerElement();
            this.contentStyle = this.getInitialContentStyle();

            await this.$nextTick();
            this.contentEl = this.resolveContentElement();
            if (!this.triggerEl || !this.contentEl) {
                return;
            }

            linkToTrigger(this.triggerEl, this.contentEl);
            this.registerLayer();
            await this.updatePosition();
            this.startAutoUpdate();

            if (this.shouldFocusFirstElementOnOpen()) {
                this.focusFirstInteractiveElement();
            } else if (this.trapActive) {
                // Inside a modal the content's own focus trap starts a little later (Alpine defers it),
                // possibly while the content is still being positioned, so it may not move focus itself;
                // until it is active the dialog's trap pulls focus back out. Enter the content and retry
                // until focus stays inside (the nested trap is active), for at most half a second.
                const deadline = Date.now() + 500;
                const enter = () => {
                    if (!this.open || !this.contentEl || this.contentEl.contains(document.activeElement)) return;
                    this.focusFirstInteractiveElement();
                    if (!this.contentEl.contains(document.activeElement) && Date.now() < deadline) setTimeout(enter, 16);
                };
                enter();
            }
        },

        closePopover() {
            this.teardownAutoUpdate();
            this.unregisterLayer();
            this.contentEl = null;
        },

        registerLayer() {
            this.unregisterLayer();
            if (!this.contentEl) {
                return;
            }

            this._unregisterLayer = registerDismissableLayer({
                id: this.$el.id || undefined,
                root: this.contentEl,
                onDismiss: () => {
                    this.open = false;
                    this.$nextTick(() => this.restoreTriggerFocus());
                }
            });
        },

        unregisterLayer() {
            if (this._unregisterLayer) {
                this._unregisterLayer();
                this._unregisterLayer = null;
            }
        },

        resolveTriggerElement() {
            const directChildTrigger = Array.from(this.$el.children)
                .find((child) => child?.hasAttribute?.('data-trigger'));

            if (directChildTrigger) {
                return directChildTrigger;
            }

            return this.$el.querySelector('[data-trigger]');
        },

        resolveContentElement() {
            const contentId = this.$el.dataset.contentId;
            return contentId ? document.getElementById(contentId) : null;
        },

        shouldFocusFirstElementOnOpen() {
            return this.$el.dataset.focusFirstElementOnOpen === 'true';
        },

        focusFirstInteractiveElement() {
            if (!this.contentEl) {
                return;
            }

            const selector = [
                'button:not([disabled])',
                '[href]',
                'input:not([disabled]):not([type="hidden"])',
                'select:not([disabled])',
                'textarea:not([disabled])',
                '[tabindex]:not([tabindex="-1"])'
            ].join(',');

            const target = this.contentEl.querySelector(selector);
            if (target && typeof target.focus === 'function') {
                target.focus();
            }
        },

        startAutoUpdate() {
            this.teardownAutoUpdate();
            if (!this.triggerEl || !this.contentEl) {
                return;
            }

            this._cleanupAutoUpdate = autoUpdate(this.triggerEl, this.contentEl, () => {
                void this.updatePosition();
            });
        },

        teardownAutoUpdate() {
            if (this._cleanupAutoUpdate) {
                this._cleanupAutoUpdate();
                this._cleanupAutoUpdate = null;
            }
        },

        parseNumber(value, fallback = null) {
            if (value === undefined || value === null || value === '') {
                return fallback;
            }

            const parsed = Number(value);
            return Number.isNaN(parsed) ? fallback : parsed;
        },

        getInitialContentStyle() {
            const strategy = this.$el.dataset.strategy || 'absolute';
            return { position: strategy, left: '0px', top: '0px', visibility: 'hidden' };
        },

        async updatePosition() {
            if (!this.triggerEl || !this.contentEl || !this.open) {
                return;
            }

            const anchor = this.$el.dataset.anchor || 'bottom';
            const mainOffset = this.parseNumber(this.$el.dataset.offset, 0);
            const crossAxisOffset = this.parseNumber(this.$el.dataset.crossAxisOffset, 0);
            const alignmentAxisOffset = this.parseNumber(this.$el.dataset.alignmentAxisOffset, null);
            const strategy = this.$el.dataset.strategy || 'absolute';
            const enableFlip = this.$el.dataset.enableFlip !== 'false';
            const enableShift = this.$el.dataset.enableShift !== 'false';
            const shiftPadding = this.parseNumber(this.$el.dataset.shiftPadding, 8);

            const middleware = [
                offset({
                    mainAxis: mainOffset,
                    crossAxis: crossAxisOffset,
                    alignmentAxis: alignmentAxisOffset
                })
            ];

            if (enableFlip) {
                middleware.push(flip());
            }

            if (enableShift) {
                middleware.push(shift({ padding: shiftPadding }));
            }

            const { x, y } = await computePosition(this.triggerEl, this.contentEl, {
                placement: anchor,
                strategy,
                middleware,
            });

            this.contentStyle = { position: strategy, left: `${x}px`, top: `${y}px`, visibility: 'visible' };
        },

        restoreTriggerFocus() {
            if (this.triggerEl?.isConnected) {
                this.triggerEl.focus();
            }
        }
    };
}
