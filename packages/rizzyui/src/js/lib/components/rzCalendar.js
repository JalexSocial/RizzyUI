import { require } from '../../runtime/rizzyRequire.js';

export default function rzCalendar() {
    // CAC-012: set by destroy(); an asset load that finishes later must not build a widget
    // (and must not read a same-id replacement's config).
    let destroyed = false;

    return {
        calendar: null,
        initialized: false,
        caption: null,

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
                    this.syncCaptionDropdowns(self);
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

            // CaptionLayout: dropdowns replace the month and year labels. The library rebuilds its header on
            // update, so they are added again then.
            if (rawConfig.caption) {
                this.caption = rawConfig.caption;
                options.onInit = (self) => this.renderCaptionDropdowns(self);
                options.onUpdate = (self) => this.renderCaptionDropdowns(self);
            }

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
         * Builds the month and year dropdowns of a dropdown caption into the calendar's header, hiding the labels
         * they replace. Each is a native select laid transparent over a label, as in shadcn/ui's calendar.
         * @param {any} self The vanilla-calendar-pro instance.
         */
        renderCaptionDropdowns(self) {
            const caption = this.caption;
            const content = self?.context?.mainElement?.querySelector('[data-vc-header="content"]');
            if (!caption || !content) return;

            const withMonths = caption.layout !== 'dropdown-years';
            const withYears = caption.layout !== 'dropdown-months';

            let row = content.querySelector('[data-slot="dropdowns"]');
            if (!row) {
                row = document.createElement('div');
                row.dataset.slot = 'dropdowns';
                row.className = caption.styles.dropdowns ?? '';
                content.prepend(row);

                const month = content.querySelector('[data-vc="month"]');
                const year = content.querySelector('[data-vc="year"]');
                if (withMonths && month) month.hidden = true;
                if (withYears && year) year.hidden = true;
                // A remaining label goes in the row, beside the dropdown.
                if (!withMonths && month) row.prepend(month);
                if (!withYears && year) row.append(year);

                if (withMonths) row.insertBefore(this._captionDropdown('month', caption.monthLabel, self), year && !withYears ? year : null);
                if (withYears) row.append(this._captionDropdown('year', caption.yearLabel, self));
            }

            this.syncCaptionDropdowns(self);
        },

        /**
         * Creates one dropdown of a dropdown caption: its frame, the native select and its visible label.
         * @param {'month'|'year'} kind Which dropdown.
         * @param {string} label The select's accessible name.
         * @param {any} self The vanilla-calendar-pro instance.
         * @returns {HTMLElement} The dropdown's frame.
         */
        _captionDropdown(kind, label, self) {
            const styles = this.caption.styles;
            const root = document.createElement('span');
            root.dataset.slot = 'dropdown-root';
            root.className = styles.dropdownRoot ?? '';

            const select = document.createElement('select');
            select.dataset.slot = 'dropdown';
            select.dataset.rzCalendarDropdown = kind;
            select.className = styles.dropdown ?? '';
            select.setAttribute('aria-label', label);
            select.addEventListener('change', () => this._onCaptionChange(self, kind, Number(select.value)));

            const text = document.createElement('span');
            text.dataset.slot = 'caption-label';
            text.className = styles.captionLabel ?? '';
            text.setAttribute('aria-hidden', 'true');
            const value = document.createElement('span');
            text.append(value, this._chevron());

            root.append(select, text);
            return root;
        },

        _chevron() {
            const ns = 'http://www.w3.org/2000/svg';
            const svg = document.createElementNS(ns, 'svg');
            svg.setAttribute('viewBox', '0 0 24 24');
            svg.setAttribute('fill', 'none');
            svg.setAttribute('stroke', 'currentColor');
            svg.setAttribute('stroke-width', '2');
            svg.setAttribute('stroke-linecap', 'round');
            svg.setAttribute('stroke-linejoin', 'round');
            svg.setAttribute('aria-hidden', 'true');
            const path = document.createElementNS(ns, 'path');
            path.setAttribute('d', 'm6 9 6 6 6-6');
            svg.append(path);
            return svg;
        },

        // The years a dropdown offers: the calendar's min and max dates, or 100 years either side of this year.
        _captionYears(self) {
            const ctx = self.context;
            const now = new Date().getFullYear();
            const min = Math.max(Number(String(ctx.dateMin).slice(0, 4)) || now - 100, now - 100);
            const max = Math.min(Number(String(ctx.dateMax).slice(0, 4)) || now + 100, now + 100);
            const selected = ctx.selectedYear;
            return { min: Math.min(min, selected), max: Math.max(max, selected) };
        },

        /**
         * Brings the dropdowns in line with the month and year the calendar shows: options, selection and labels.
         * @param {any} self The vanilla-calendar-pro instance.
         */
        syncCaptionDropdowns(self) {
            const root = self?.context?.mainElement;
            if (!this.caption || !root) return;
            const ctx = self.context;
            const month = ctx.selectedMonth;
            const year = ctx.selectedYear;
            const monthNames = ctx.locale?.months?.short ?? [];
            const longNames = ctx.locale?.months?.long ?? monthNames;
            const minDate = String(ctx.dateMin ?? '');
            const maxDate = String(ctx.dateMax ?? '');

            root.querySelectorAll('select[data-rz-calendar-dropdown]').forEach((select) => {
                const kind = select.dataset.rzCalendarDropdown;
                const options = [];
                if (kind === 'month') {
                    for (let m = 0; m < 12; m++) {
                        const key = `${year}-${String(m + 1).padStart(2, '0')}`;
                        const outside = (minDate && key < minDate.slice(0, 7)) || (maxDate && key > maxDate.slice(0, 7));
                        options.push({ value: m, text: monthNames[m] ?? String(m + 1), label: longNames[m], disabled: !!outside });
                    }
                } else {
                    const { min, max } = this._captionYears(self);
                    for (let y = min; y <= max; y++) options.push({ value: y, text: String(y) });
                }

                const signature = options.map(o => `${o.value}:${o.disabled ? 1 : 0}`).join(',');
                if (select.dataset.rzOptions !== signature) {
                    select.replaceChildren(...options.map(o => {
                        const option = document.createElement('option');
                        option.value = String(o.value);
                        option.textContent = o.label ?? o.text;
                        option.disabled = !!o.disabled;
                        return option;
                    }));
                    select.dataset.rzOptions = signature;
                }

                const current = kind === 'month' ? month : year;
                select.value = String(current);
                const shown = options.find(o => o.value === current);
                const label = select.parentElement?.querySelector('[data-slot="caption-label"] > span');
                if (label) label.textContent = shown?.text ?? String(current);
            });
        },

        // Moves the calendar to the chosen month or year, keeping the selected dates.
        _onCaptionChange(self, kind, value) {
            const ctx = self.context;
            let month = kind === 'month' ? value : ctx.selectedMonth;
            const year = kind === 'year' ? value : ctx.selectedYear;

            // Keep the month within the min and max dates when the year changes.
            const key = m => `${year}-${String(m + 1).padStart(2, '0')}`;
            const minMonth = String(ctx.dateMin ?? '').slice(0, 7);
            const maxMonth = String(ctx.dateMax ?? '').slice(0, 7);
            if (minMonth && key(month) < minMonth) month = Number(minMonth.slice(5, 7)) - 1;
            if (maxMonth && key(month) > maxMonth) month = Number(maxMonth.slice(5, 7)) - 1;

            self.set({ selectedMonth: month, selectedYear: year }, { dates: false, month: true, year: true, time: false, locale: false });
            this.syncCaptionDropdowns(self);
            this.dispatchCalendarEvent(kind === 'month' ? 'click-month' : 'click-year', {
                event: null,
                month: self.context.selectedMonth,
                year: self.context.selectedYear
            });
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
