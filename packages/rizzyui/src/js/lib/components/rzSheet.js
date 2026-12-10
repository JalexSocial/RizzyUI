import { createFocusScope } from '../../runtime/a11y/focusScope.js';
import { takeBufferedEvent } from '../../runtime/lazyEvents.js';
import { removeMissingReferences } from '../../runtime/a11y/triggerReference.js';
import { registerDismissableLayer } from '../../runtime/a11y/dismissableLayer.js';
import { focusInsideNestedTrap } from '../../runtime/a11y/nestedTrapFocus.js';

export default function rzSheet() {
    return {
        open: false,
        modal: true,
        dismissOnOutsideClick: true,
        focusScope: null,
        unregisterLayer: null,
        // The panel's focus trap (SheetContent), active only while a modal sheet is open inside a modal
        // dialog: the panel is teleported to <body>, outside the dialog's trap.
        nestedTrapActive: false,
        _returnFocus: null,
        _onOpenEvent: null,
        _onCloseEvent: null,
        _eventNames: null,

        init() {
            this.open = this.$el.dataset.defaultOpen === 'true';
            this.modal = this.$el.dataset.modal !== 'false';
            this.dismissOnOutsideClick = this.$el.dataset.dismissOnOutsideClick !== 'false';

            // SF-002, D-29: open and close from window events (HX-Trigger, $dispatch). A detail id
            // targets one sheet; without one, every sheet listening for the event reacts.
            const targets = (event) => {
                const id = event?.detail?.id;
                return !id || id === this.$el.id;
            };
            const openEvent = this.$el.dataset.eventTriggerName || '';
            const closeEvent = this.$el.dataset.closeEventName || 'rz:sheet-close';
            this._onOpenEvent = (event) => { if (targets(event)) this.show(); };
            this._onCloseEvent = (event) => { if (targets(event)) this.close(); };
            if (openEvent) {
                window.addEventListener(openEvent, this._onOpenEvent);
                // SF-039: an open event sent before this sheet started.
                // CAC-007: replay an open sent before this sheet started, if it was untargeted or
                // targeted at this sheet; never one meant for a sibling.
                this.$el.__rzFiltersEventsById = true;
                const buffered = takeBufferedEvent(openEvent, { element: this.$el, ids: [this.$el.id], filtersById: true });
                if (buffered) this.$nextTick(() => this._onOpenEvent({ detail: buffered.detail }));
            }
            window.addEventListener(closeEvent, this._onCloseEvent);
            this._eventNames = { openEvent, closeEvent };

            // D-24: rz:sheet:open and rz:sheet:close notify state changes. Close fires after focus has
            // returned to where it was, so a listener can move it elsewhere.
            const notify = (isOpen) => this.$el.dispatchEvent(new CustomEvent(isOpen ? 'rz:sheet:open' : 'rz:sheet:close', { bubbles: true, detail: { id: this.$el.id } }));
            this.$watch('open', (isOpen) => {
                if (isOpen) {
                    this.nestedTrapActive = this.modal && !!this.$el.closest?.('[aria-modal="true"]');
                    this._returnFocus = this.nestedTrapActive ? document.activeElement : null;
                    this.registerInteractions();
                    this.applyClosedState(false);
                    notify(true);
                    return;
                }

                const nested = this.nestedTrapActive;
                const returnTo = this._returnFocus;
                this.nestedTrapActive = false;
                this._returnFocus = null;
                this.teardownInteractions();
                this.applyClosedState(true);
                // Inside a dialog the panel's trap is released when Alpine next applies state; until
                // then it pulls focus back into the panel, so return focus after that.
                if (nested && returnTo?.isConnected) this.$nextTick(() => returnTo.focus());
                notify(false);
            });

            // The panel is teleported, and its x-ref is registered only after this init() runs.
            // Alpine caches the $refs proxy on first access, so reading $refs here would cache an
            // empty set. Defer the initial lookup until the teleported content is initialized.
            this.$nextTick(() => {
                // A closed panel is in the DOM too, so fix its references as soon as it exists.
                removeMissingReferences(this.getPanel());
                this.applyClosedState(!this.open);
                if (this.open) {
                    this.registerInteractions();
                    // A sheet rendered open (DefaultOpen) opened too.
                    notify(true);
                }
            });
        },

        registerInteractions() {
            const panel = this.getPanel();
            if (!panel) {
                return;
            }

            removeMissingReferences(panel);

            if (!this.unregisterLayer) {
                this.unregisterLayer = registerDismissableLayer({
                    root: panel,
                    onDismiss: ({ reason }) => {
                        if (!this.open) return;
                        if (reason === 'outside-pointer' && !this.dismissOnOutsideClick) return;
                        this.close();
                    }
                });
            }

            if (this.modal && !this.focusScope) {
                // The `open` watcher runs before x-show has displayed the panel, so nothing inside it
                // is focusable yet and focus would stay on the trigger, behind the overlay (SF-074).
                // Activate once the panel is shown; x-show can take a few frames when the sheet opens
                // from an event, so wait for the panel to have a box (at most ten frames).
                const activate = (attempt) => {
                    if (!this.open || this.focusScope || !panel.isConnected) return;
                    if (panel.getClientRects().length === 0 && attempt < 10) {
                        requestAnimationFrame(() => activate(attempt + 1));
                        return;
                    }
                    this.focusScope = createFocusScope(panel, {
                        fallbackFocus: panel,
                        // SF-032: a selector for the element that takes focus when the sheet opens.
                        initialFocus: this.$el.dataset.initialFocus || null,
                    });
                    this.focusScope.activate();
                    if (this.nestedTrapActive) {
                        // The dialog's trap pulls focus back out until the panel's own trap is active.
                        focusInsideNestedTrap({
                            container: panel,
                            focus: () => this.focusScope?.focusInitial(),
                            isOpen: () => this.open,
                        });
                    }
                };
                this.$nextTick(() => activate(0));
            }
        },

        destroy() {
            // Alpine calls destroy() when the sheet is removed (for example replaced by an htmx
            // swap). Without this, an open sheet would leave its dismissable layer, and that
            // layer's document listeners, registered after the DOM is gone.
            this.teardownInteractions();
            if (this._eventNames?.openEvent) window.removeEventListener(this._eventNames.openEvent, this._onOpenEvent);
            if (this._eventNames) window.removeEventListener(this._eventNames.closeEvent, this._onCloseEvent);
        },

        teardownInteractions() {
            if (this.focusScope) {
                this.focusScope.deactivate();
                this.focusScope = null;
            }

            if (this.unregisterLayer) {
                this.unregisterLayer();
                this.unregisterLayer = null;
            }
        },

        applyClosedState(closed) {
            const panel = this.getPanel();
            if (!panel) {
                return;
            }

            panel.setAttribute('aria-hidden', closed ? 'true' : 'false');
        },

        getPanel() {
            // SheetContent teleports the panel to <body>; Alpine keeps its x-ref on this component.
            return this.$refs?.rzSheetPanel ?? this.$root.querySelector('[data-rz-sheet-panel]');
        },

        toggle() {
            this.open = !this.open;
        },

        close() {
            this.open = false;
        },

        show() {
            this.open = true;
        },

        state() {
            return this.open ? 'open' : 'closed';
        }
    };
}
