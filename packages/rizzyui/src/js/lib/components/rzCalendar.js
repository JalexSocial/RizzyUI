import { require } from '../../runtime/rizzyRequire.js';

export default function rzCalendar() {
    // CAC-012: set by destroy(); an asset load that finishes later must not build a widget
    // (and must not read a same-id replacement's config).
    let destroyed = false;

    return {
        calendar: null,
        initialized: false,

        /**
         * Executes the `init` operation.
         * @returns {any} Returns the result of `init` when applicable.
         */
        init() {
            const assets = JSON.parse(this.$el.dataset.assets || '[]');
            const configId = this.$el.dataset.configId;
            const nonce = this.$el.dataset.nonce;

            if (assets.length === 0) {
                console.warn('RzCalendar: No assets configured.');
                return;
            }

            // Wait for assets to load
            require(assets, {
                success: () => {
                    if (destroyed) return;
                    this.initCalendar(configId);
                },
                error: (e) => console.error("RzCalendar: Failed to load assets", e)
            }, nonce);
        },

        /**
         * Executes the `initCalendar` operation.
         * @param {any} configId Input value for this method.
         * @returns {any} Returns the result of `initCalendar` when applicable.
         */
        initCalendar(configId) {
            if (destroyed || this.calendar) return;
            const configElement = document.getElementById(configId);
            if (!configElement) {
                console.error(`RzCalendar: Config element #${configId} not found.`);
                return;
            }

            let rawConfig = {};
            try {
                rawConfig = JSON.parse(configElement.textContent);
            } catch (e) {
                console.error("RzCalendar: Failed to parse config JSON", e);
                return;
            }

            // Define VCP v3 compatible event handlers based on options.ts
            // These map VCP callbacks to RizzyUI standardized kebab-case DOM events
            const eventHandlers = {
                onClickDate: (self, e) => {
                    this.dispatchCalendarEvent('click-day', {
                        event: e,
                        dates: self.context.selectedDates
                    });
                },
                onClickWeekNumber: (self, number, year, dateEls, e) => {
                    this.dispatchCalendarEvent('click-week-number', {
                        event: e,
                        number: number,
                        year: year,
                        days: dateEls
                    });
                },
                onClickMonth: (self, e) => {
                    this.dispatchCalendarEvent('click-month', {
                        event: e,
                        month: self.context.selectedMonth
                    });
                },
                onClickYear: (self, e) => {
                    this.dispatchCalendarEvent('click-year', {
                        event: e,
                        year: self.context.selectedYear
                    });
                },
                onClickArrow: (self, e) => {
                    this.dispatchCalendarEvent('click-arrow', {
                        event: e,
                        year: self.context.selectedYear,
                        month: self.context.selectedMonth
                    });
                },
                onChangeTime: (self, e, isError) => {
                    this.dispatchCalendarEvent('change-time', {
                        event: e,
                        time: self.context.selectedTime,
                        hours: self.context.selectedHours,
                        minutes: self.context.selectedMinutes,
                        keeping: self.context.selectedKeeping,
                        isError: isError
                    });
                }
            };

            // Merge specialized logic
            // Note: VCP v3 expects styles and handlers at the root level of options
            const options = {
                ...rawConfig.options,
                styles: rawConfig.styles,
                ...eventHandlers
            };

            // Initialize VCP
            if (window.VanillaCalendarPro) {
                this.calendar = new VanillaCalendarPro.Calendar(this.$refs.calendarEl, options);
                this.calendar.init();
                this.initialized = true;

                // Dispatch init event
                this.dispatchCalendarEvent('init', { instance: this.calendar });
            } else {
                console.error("RzCalendar: VanillaCalendar global not found.");
            }
        },

        /**
         * Executes the `dispatchCalendarEvent` operation.
         * @param {any} eventName Input value for this method.
         * @param {any} detail Input value for this method.
         * @returns {any} Returns the result of `dispatchCalendarEvent` when applicable.
         */
        dispatchCalendarEvent(eventName, detail) {
            // Dispatch with prefix 'rz:calendar:'
            // Resulting events: 'rz:calendar:click-day', 'rz:calendar:change-time', etc.
            const type = `rz:calendar:${eventName}`;

            // The provider this calendar belongs to: the nearest one in its Alpine scope, also when the
            // calendar is teleported out of it (into a popover).
            const provider = typeof this.rzCalendarProviderElement === 'function'
                ? this.rzCalendarProviderElement()
                : null;

            // CAC-006: the event bubbles, so every provider around it hears it. It names its owner so
            // that only that provider adopts the dates; an outer, independent provider ignores it.
            // Same options as Alpine's $dispatch, which this replaces (bubbles, composed, cancelable).
            const markOwner = (event) => {
                if (provider) Object.defineProperty(event, 'rzCalendarProvider', { value: provider });
                return event;
            };
            this.$el.dispatchEvent(markOwner(new CustomEvent(type, { detail, bubbles: true, composed: true, cancelable: true })));

            // SF-057: in a popover the calendar is teleported to <body>, so its events never bubble to
            // the provider around the popover. Dispatch on the provider's element as well when it is
            // not an ancestor.
            if (provider && provider.isConnected && !provider.contains(this.$el)) {
                const event = markOwner(new CustomEvent(type, { detail, bubbles: true, composed: true }));
                // The provider answers on the calendar too (range-complete), so it can reach listeners
                // inside the popover, around the teleported calendar.
                Object.defineProperty(event, 'rzCalendarSource', { value: this.$el });
                provider.dispatchEvent(event);
            }
        },

        /**
         * Executes the `destroy` operation.
         * @returns {any} Returns the result of `destroy` when applicable.
         */
        destroy() {
            destroyed = true;
            if (this.calendar) {
                this.calendar.destroy();
                this.calendar = null;
                this.initialized = false;
                this.dispatchCalendarEvent('destroy', {});
            }
        }
    };
}
