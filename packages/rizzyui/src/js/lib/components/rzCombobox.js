import { require } from '../../runtime/rizzyRequire.js';


export default function rzCombobox() {
    // CAC-012: set by destroy(); an asset load that finishes later must not build a widget.
    let destroyed = false;
    // Listens on the posted <select>, which outlives Tom Select; removed by destroy().
    let removeSelectListener = null;

    return {
        tomSelect: null,
        _selectAriaHidden: null,
        value: '',
        values: [],
        text: '',
        texts: [],
        // The selection last applied to the select and Tom Select; a write to `value` or `values`
        // that matches it is a no-op (CSC-D2).
        appliedValues: [],

        /**
         * Executes the `init` operation.
         * @returns {any} Returns the result of `init` when applicable.
         */
        init() {
            const assets = JSON.parse(this.$el.dataset.assets || '[]');
            const nonce = this.$el.dataset.nonce;

            // The server-rendered selection is readable before Tom Select loads, and writes made
            // before then go to the native select, which Tom Select reads when it initializes.
            this.syncSelectedState(false);
            this.$watch('value', (next) => this.onSelectionWritten(next));
            this.$watch('values', (next) => this.onSelectionWritten(next));

            if (assets.length > 0 && typeof require === 'function') {
                require(assets, {
                    success: () => { if (!destroyed) this.initTomSelect(); },
                    error: (err) => console.error('RzCombobox: Failed to load assets.', err)
                }, nonce);
            } else if (window.TomSelect) {
                this.initTomSelect();
            }
        },

        /**
         * Executes the `initTomSelect` operation.
         * @returns {any} Returns the result of `initTomSelect` when applicable.
         */
        initTomSelect() {
            if (destroyed || this.tomSelect) return;
            const selectEl = this.$refs.selectInput;
            if (!selectEl) return;

            const configEl = document.getElementById(this.$el.dataset.configId);
            const config = configEl ? JSON.parse(configEl.textContent) : {};

            const render = {};
            
            const createAlpineRow = (templateRef, data) => {
                if (!templateRef) return null;
                
                const div = document.createElement('div');

                let parsedItem = data.item;
                if (typeof parsedItem === 'string') {
                    try {
                        parsedItem = JSON.parse(parsedItem);
                    } catch (e) {
                        // If parsing fails, leave parsedItem as the original string
                    }
                }

                const scope = {
                    ...data,
                    item: parsedItem
                };

                if (Alpine && typeof window.Alpine.addScopeToNode === 'function') {
                    window.Alpine.addScopeToNode(div, scope);
                } else {
                    div._x_dataStack = [scope];
                }
                
                div.innerHTML = templateRef.innerHTML;
                
                return div;
            };

            if (this.$refs.optionTemplate) {
                render.option = (data, escape) => createAlpineRow(this.$refs.optionTemplate, data);
            }
            if (this.$refs.itemTemplate) {
                render.item = (data, escape) => createAlpineRow(this.$refs.itemTemplate, data);
            }

            // The theme's classes for the parts Tom Select renders from templates: a group's separator and
            // heading, the no-results message and, after a plain option's text, the check a selected option shows.
            const { indicatorClass, labelClass, separatorClass, emptyClass, emptyText, removeClass } = this.$el.dataset;
            const checkIcon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
            const removeIcon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="pointer-events-none" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
            render.optgroup = (data) => {
                const group = document.createElement('div');
                group.className = 'optgroup';
                const separator = document.createElement('div');
                separator.className = separatorClass ?? '';
                separator.setAttribute('aria-hidden', 'true');
                separator.dataset.slot = 'combobox-separator';
                group.append(separator, data.options);
                return group;
            };
            render.optgroup_header = function (data, escape) {
                return `<div class="optgroup-header ${labelClass ?? ''}" data-slot="combobox-label">${escape(data[this.settings.optgroupLabelField])}</div>`;
            };
            render.no_results = (data, escape) =>
                `<div class="no-results ${emptyClass ?? ''}" data-slot="combobox-empty">${escape(emptyText || 'No results found.')}</div>`;
            if (!render.option) {
                render.option = function (data, escape) {
                    return `<div>${escape(data[this.settings.labelField])}<span class="${indicatorClass ?? ''}" data-slot="combobox-item-indicator">${checkIcon}</span></div>`;
                };
            }

            config.dataAttr = "data-item";

            // The theme's classes for the parts Tom Select renders, after Tom Select's own class names.
            const themed = (base, extra) => extra ? `${base} ${extra}` : base;
            const { controlClass, dropdownClass, listClass, optionClass, itemClass } = this.$el.dataset;
            config.controlClass = themed('ts-control', controlClass);
            config.dropdownClass = themed('ts-dropdown', dropdownClass);
            config.dropdownContentClass = themed('ts-dropdown-content', listClass);
            config.optionClass = themed('option', optionClass);
            config.itemClass = themed('item', itemClass);

            // A chip's remove button takes the theme's classes and an X icon, unless the app set its own.
            if (Array.isArray(config.plugins)) {
                config.plugins = config.plugins.map((plugin) => {
                    const name = typeof plugin === 'string' ? plugin : plugin?.name;
                    if (name !== 'remove_button') return plugin;
                    const options = { ...(typeof plugin === 'object' ? plugin.options : null) };
                    if (!options.className || options.className === 'remove') options.className = themed('remove', removeClass);
                    if (!options.label || options.label === '&times;') options.label = removeIcon;
                    return { name, options };
                });
            }

            const alpine = this;

            // SF-046: Tom Select throttles refreshing the option list (300 ms), so a fast Enter picked
            // the option highlighted for the previous query. Local options need no throttle.
            if (!('refreshThrottle' in config) && !config.load) config.refreshThrottle = 0;

            this.tomSelect = new TomSelect(selectEl, {
                ...config,
                render: render,
                onInitialize: function() {
                    // SF-055: checkbox_options renders a checkbox per option; out of the tab order
                    // (the listbox is operated with aria-activedescendant) so Tab leaves the control.
                    this.hook('after', 'refreshOptions', () => {
                        this.dropdown?.querySelectorAll('input.tomselect-checkbox').forEach((box) => {
                            box.tabIndex = -1;
                            box.setAttribute('aria-hidden', 'true');
                        });
                    });
                    // The theme styles the highlighted option by data-highlighted, as shadcn's combobox does.
                    const markHighlighted = () => {
                        this.dropdown_content?.querySelectorAll('[data-highlighted]').forEach((el) => {
                            if (el !== this.activeOption) el.removeAttribute('data-highlighted');
                        });
                        this.activeOption?.setAttribute('data-highlighted', '');
                    };
                    this.hook('after', 'setActiveOption', markHighlighted);
                    this.hook('after', 'clearActiveOption', markHighlighted);
                    this.sync();
                    alpine.syncSelectedState(false);
                    const controlInput = this.control_input;
                    const control = this.control;
                    const dropdown = this.dropdown;

                    if (controlInput) {
                        const selectId = selectEl.id || this.inputId || this.$input?.id || '';
                        if (selectId) {
                            controlInput.id = `${selectId}-ts-input`;
                        }
                        const ariaLabel = selectEl.getAttribute('aria-label');
                        if (ariaLabel) {
                            controlInput.setAttribute('aria-label', ariaLabel);
                        }
                        const ariaLabelledBy = selectEl.getAttribute('aria-labelledby');
                        if (ariaLabelledBy) {
                            controlInput.setAttribute('aria-labelledby', ariaLabelledBy);
                        }
                        const ariaDescribedBy = selectEl.getAttribute('aria-describedby');
                        if (ariaDescribedBy) {
                            controlInput.setAttribute('aria-describedby', ariaDescribedBy);
                        }
                        const ariaInvalid = selectEl.getAttribute('aria-invalid');
                        if (ariaInvalid) {
                            controlInput.setAttribute('aria-invalid', ariaInvalid);
                        }
                        if (selectEl.disabled) {
                            controlInput.setAttribute('aria-disabled', 'true');
                        }
                    }

                    if (control) {
                        const describedBy = selectEl.getAttribute('aria-describedby');
                        if (describedBy) {
                            control.setAttribute('aria-describedby', describedBy);
                        }
                    }

                    if (dropdown && this.dropdown_content?.id) {
                        dropdown.setAttribute('aria-controls', this.dropdown_content.id);
                    }

                    // The original <select> stays in the DOM (visually hidden, tabindex -1) so the form
                    // posts its value. Tom Select moves its <label for> to the control input, which
                    // left a second, unnamed combobox in the accessibility tree; hide it from AT.
                    alpine._selectAriaHidden = selectEl.getAttribute('aria-hidden');
                    selectEl.setAttribute('aria-hidden', 'true');

                    // Browser autofill types into the control input without focusing it, often in
                    // several fields in the same task. Tom Select answers `input` by opening its list,
                    // which focuses the control, so two autofilled comboboxes took focus from each other
                    // and both lists opened. Text that arrives while the control input is not focused is
                    // applied as a pick instead; the capture listener runs before Tom Select's own.
                    if (controlInput && this.wrapper) {
                        this.wrapper.addEventListener('input', (event) => {
                            if (event.target !== controlInput || document.activeElement === controlInput) return;
                            event.stopImmediatePropagation();
                            alpine.applyFilledText(controlInput.value);
                        }, true);
                    }

                    // Autofill can also set the posted <select> directly; Tom Select does not watch it.
                    const onSelectChange = () => alpine.onSelectChanged();
                    selectEl.addEventListener('change', onSelectChange);
                    removeSelectListener = () => selectEl.removeEventListener('change', onSelectChange);
                },
                onChange: function() {
                    this.sync();
                    alpine.syncSelectedState(true);
                }
            });
        },


        /**
         * Selects the given value (single) or values (multiple) as if the user had picked them:
         * Tom Select, the posted select, `value`/`values`/`text`/`texts` follow and
         * `rz:combobox:change` is dispatched once if the selection changed. A value that is not an
         * available, enabled option rejects the call and leaves the selection as it was.
         * @param {string|string[]} value
         */
        setValue(value) {
            const selectEl = this.$refs.selectInput;
            if (!selectEl) return;

            const available = new Set(this.tomSelect
                ? Object.entries(this.tomSelect.options || {}).filter(([, option]) => !option?.disabled).map(([key]) => key)
                : Array.from(selectEl.options || []).filter((option) => !option.disabled).map((option) => option.value));
            let requested = this.toValueList(value);
            if (!selectEl.multiple) requested = requested.slice(0, 1);

            // A value that is not an available option rejects the write; the state is restored.
            if (requested.some((candidate) => !available.has(candidate))
                || this.sameValues(requested, this.appliedValues)) {
                this.syncSelectedState(false);
                return;
            }

            if (this.tomSelect) {
                // Not silent: the same path as a pick in the list (onChange, the select's change event).
                this.tomSelect.setValue(selectEl.multiple ? requested : (requested[0] ?? ''));
                // Restores the state if Tom Select did not apply the selection.
                this.syncSelectedState(false);
                return;
            }

            Array.from(selectEl.options || []).forEach((option) => {
                option.selected = requested.includes(option.value);
            });
            if (!selectEl.multiple && requested.length === 0) selectEl.value = '';
            selectEl.dispatchEvent(new Event('change', { bubbles: true }));
            this.syncSelectedState(true);
        },

        /**
         * Applies a write to `value` or `values` from outside the component (x-syncprop,
         * Rizzy.$data) through `setValue()` (CSC-D2, RZUI-065). The component's own updates assign
         * the applied selection, so for them this is a no-op.
         */
        onSelectionWritten(next) {
            if (this.sameValues(this.toValueList(next), this.appliedValues)) return;
            this.setValue(next);
        },

        toValueList(value) {
            const list = Array.isArray(value) ? value : [value];
            return list
                .filter((candidate) => candidate !== null && candidate !== undefined && candidate !== '')
                .map((candidate) => String(candidate));
        },

        sameValues(left, right) {
            return left.length === right.length && left.every((value, index) => value === right[index]);
        },

        /**
         * Applies text that was put in the control input without the user typing there (browser
         * autofill): the option whose value or text matches it, ignoring case, is picked; with
         * `Create`, text that matches no option becomes a new entry. Otherwise the selection is kept.
         * The text box is cleared and the list stays closed, so focus does not move.
         */
        applyFilledText(text) {
            const tomSelect = this.tomSelect;
            const selectEl = this.$refs.selectInput;
            if (!tomSelect || !selectEl) return;

            tomSelect.setTextboxValue('');
            const query = String(text ?? '').trim();
            if (!query) return;

            const wanted = query.toLocaleLowerCase();
            const labelField = tomSelect.settings.labelField;
            const match = Object.entries(tomSelect.options || {}).find(([key, option]) => !option?.disabled
                && (key.toLocaleLowerCase() === wanted || String(option?.[labelField] ?? '').trim().toLocaleLowerCase() === wanted));

            if (match) {
                this.setValue(selectEl.multiple ? [...this.appliedValues.filter((value) => value !== match[0]), match[0]] : match[0]);
            } else if (tomSelect.settings.create) {
                tomSelect.createItem(query);
            }
        },

        /**
         * Shows a selection that was set on the posted select by something other than Tom Select
         * (browser autofill, another script) in Tom Select, with one `rz:combobox:change`.
         */
        onSelectChanged() {
            const selectEl = this.$refs.selectInput;
            if (!this.tomSelect || !selectEl) return;

            const selected = this.toValueList(Array.from(selectEl.selectedOptions || []).map((option) => option.value));
            if (this.sameValues(selected, this.toValueList(this.tomSelect.getValue()))) return;
            this.setValue(selected);
        },

        syncSelectedState(emit = true) {
            const selectEl = this.$refs.selectInput;
            if (!selectEl) return;

            const rawValue = this.tomSelect ? this.tomSelect.getValue() : Array.from(selectEl.selectedOptions || []).map((option) => option?.value ?? '');

            const normalizedValues = Array.isArray(rawValue)
                ? rawValue.filter((value) => value !== null && value !== undefined && value !== '').map((value) => String(value))
                : (rawValue === null || rawValue === undefined || rawValue === '' ? [] : [String(rawValue)]);

            const normalizedTexts = normalizedValues.map((value) => this.getOptionText(value));

            this.appliedValues = [...normalizedValues];
            this.values = normalizedValues;
            this.value = selectEl.multiple ? [...normalizedValues] : (normalizedValues[0] || '');
            this.texts = normalizedTexts;
            this.text = selectEl.multiple ? normalizedTexts.join(', ') : (normalizedTexts[0] || '');

            if (emit) {
                this.$dispatch('rz:combobox:change', {
                    id: this.$el.id || null,
                    selectId: selectEl.id || null,
                    name: selectEl.name || '',
                    multiple: selectEl.multiple,
                    value: this.value,
                    values: this.values,
                    text: this.text,
                    texts: this.texts
                });
            }
        },

        getOptionText(value) {
            const key = String(value);
            const tomSelectText = this.tomSelect?.options?.[key]?.text;
            if (typeof tomSelectText === 'string' && tomSelectText.length > 0) {
                return tomSelectText;
            }

            const selectEl = this.$refs.selectInput;
            if (selectEl) {
                const option = Array.from(selectEl.options || []).find((candidate) => String(candidate?.value ?? '') === key);
                if (option?.text) {
                    return option.text;
                }
            }

            return key;
        },

        /**
         * Executes the `destroy` operation.
         * @returns {any} Returns the result of `destroy` when applicable.
         */
        destroy() {
            destroyed = true;
            removeSelectListener?.();
            removeSelectListener = null;
            if (this.tomSelect) {
                this.tomSelect.destroy();
                this.tomSelect = null;
                const selectEl = this.$refs.selectInput;
                if (selectEl) {
                    if (this._selectAriaHidden === null || this._selectAriaHidden === undefined) {
                        selectEl.removeAttribute('aria-hidden');
                    } else {
                        selectEl.setAttribute('aria-hidden', this._selectAriaHidden);
                    }
                }
            }
        }
    };
}
